from datetime import datetime, time
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.models import ActivityLog, Alert, Command, IrrigationRun, Schedule, Sector, User
from app.security.auth import get_current_user, require_admin
from app.security.permissions import get_authorized_farm, get_sector_permission
from app.services.irrigation_engine import simulator

router = APIRouter(prefix="/api", tags=["Irrigation & Sécurité"])


class StartIrrigationRequest(BaseModel):
    sector_id: str
    duration_min: int | None = Field(default=None, ge=5, le=120)


class StopIrrigationRequest(BaseModel):
    sector_id: str | None = None


class SectorConfigRequest(BaseModel):
    irrigation_mode: str = Field(pattern="^(MANUAL|AUTOMATIC)$")
    authorized_manual_duration_min: int = Field(ge=5, le=120)


class ScheduleUpdateRequest(BaseModel):
    start_time: str = Field(pattern="^([01]\\d|2[0-3]):[0-5]\\d$")
    duration_min: int = Field(ge=5, le=120)
    weekdays_mask: int = Field(ge=0, le=127)
    enabled: bool


class ClockSyncRequest(BaseModel):
    day_index: int = Field(ge=0, le=6)
    hour: int = Field(ge=0, le=23)
    minute: int = Field(ge=0, le=59)


@router.post("/irrigation/start")
def start_irrigation(
    payload: StartIrrigationRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    farm, member = get_authorized_farm(db, current_user)
    sector = db.query(Sector).filter(Sector.id == payload.sector_id, Sector.farm_id == farm.id).first()
    if not sector:
        raise HTTPException(status_code=404, detail="Secteur introuvable.")

    if current_user.role == "USER":
        perm = get_sector_permission(db, member, sector)
        if not perm or not perm.can_start_manual:
            raise HTTPException(status_code=403, detail="Secteur non autorisé")

    if sector.irrigation_mode != "MANUAL":
        raise HTTPException(status_code=409, detail="Mode automatique actif")

    fault = simulator.check_farm_safety(db, farm, sector)
    if fault:
        raise HTTPException(status_code=409, detail=fault[1])

    # Eviter les doublons sur ce même secteur
    duplicate = (
        db.query(IrrigationRun)
        .filter(
            IrrigationRun.sector_id == sector.id,
            IrrigationRun.status.in_(["REQUESTED", "QUEUED", "OPENING_VALVE", "IRRIGATING"]),
        )
        .first()
    )
    if duplicate:
        raise HTTPException(status_code=409, detail=f"Une demande ou irrigation est déjà active sur {sector.code}.")

    duration = (
        payload.duration_min
        if (current_user.role == "ADMIN" and payload.duration_min is not None)
        else sector.authorized_manual_duration_min
    )

    # USER -> en attente de validation ADMIN (REQUESTED) | ADMIN -> directement en file (QUEUED)
    initial_status = "REQUESTED" if current_user.role == "USER" else "QUEUED"

    run = IrrigationRun(
        farm_id=farm.id,
        sector_id=sector.id,
        initiated_by=current_user.id,
        mode="MANUAL",
        status=initial_status,
        planned_duration_min=duration,
        provenance="SIMULATED",
    )
    if sector.status == "IDLE":
        sector.status = initial_status

    db.add(run)
    db.add(ActivityLog(
        farm_id=farm.id, actor_id=current_user.id, action="START_MANUAL_REQUEST",
        resource_type="SECTOR", resource_id=sector.id, result=initial_status,
        details={"duration_min": duration},
    ))
    db.commit()

    if initial_status == "REQUESTED":
        return {"message": f"Demande envoyée à l'administrateur pour validation ({sector.code}, {duration} min).", "run_id": run.id}
    return {"message": f"Irrigation mise en file pour {sector.code} ({duration} min).", "run_id": run.id}


@router.post("/irrigation/requests/{run_id}/approve")
def approve_irrigation_request(
    run_id: str,
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    farm, _ = get_authorized_farm(db, admin)
    run = db.query(IrrigationRun).filter(
        IrrigationRun.id == run_id, IrrigationRun.farm_id == farm.id, IrrigationRun.status == "REQUESTED"
    ).first()
    if not run:
        raise HTTPException(status_code=404, detail="Demande introuvable ou déjà traitée.")

    sector = db.query(Sector).filter(Sector.id == run.sector_id).first()
    fault = simulator.check_farm_safety(db, farm, sector)
    if fault:
        raise HTTPException(status_code=409, detail=fault[1])

    run.status = "QUEUED"
    if sector and sector.status in ("IDLE", "REQUESTED"):
        sector.status = "QUEUED"

    db.add(ActivityLog(
        farm_id=farm.id, actor_id=admin.id, action="APPROVE_IRRIGATION",
        resource_type="IRRIGATION_RUN", resource_id=run.id, result="APPROVED",
    ))
    db.commit()
    return {"message": f"Demande approuvée pour {sector.code if sector else ''}. Mise en file séquentielle."}


@router.post("/irrigation/requests/{run_id}/reject")
def reject_irrigation_request(
    run_id: str,
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    farm, _ = get_authorized_farm(db, admin)
    run = db.query(IrrigationRun).filter(
        IrrigationRun.id == run_id, IrrigationRun.farm_id == farm.id, IrrigationRun.status == "REQUESTED"
    ).first()
    if not run:
        raise HTTPException(status_code=404, detail="Demande introuvable ou déjà traitée.")

    sector = db.query(Sector).filter(Sector.id == run.sector_id).first()
    run.status = "CANCELLED"
    run.failure_reason = "Refusée par l'administrateur"
    run.ended_at = datetime.utcnow()
    if sector and sector.status == "REQUESTED":
        sector.status = "IDLE"

    db.add(ActivityLog(
        farm_id=farm.id, actor_id=admin.id, action="REJECT_IRRIGATION",
        resource_type="IRRIGATION_RUN", resource_id=run.id, result="REJECTED",
    ))
    db.commit()
    return {"message": "Demande refusée."}


@router.post("/irrigation/stop")
def stop_irrigation(
    payload: StopIrrigationRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    farm, member = get_authorized_farm(db, current_user)
    query = db.query(IrrigationRun).filter(
        IrrigationRun.farm_id == farm.id,
        IrrigationRun.status.in_(["REQUESTED", "QUEUED", "OPENING_VALVE", "IRRIGATING"]),
    )
    if payload.sector_id:
        query = query.filter(IrrigationRun.sector_id == payload.sector_id)
    run = query.order_by(IrrigationRun.created_at.asc()).first()
    if not run:
        raise HTTPException(status_code=404, detail="Aucune irrigation active à arrêter.")

    sector = db.query(Sector).filter(Sector.id == run.sector_id).first()
    if current_user.role == "USER":
        perm = get_sector_permission(db, member, sector)
        if not perm or not perm.can_stop:
            raise HTTPException(status_code=403, detail="Arrêt non autorisé pour ce secteur.")

    if run.status in ("REQUESTED", "QUEUED"):
        run.status = "CANCELLED"
        run.ended_at = datetime.utcnow()
        sector.status = "IDLE"
    else:
        farm.pump_on = False
        run.status = "CLOSING_VALVE"
        sector.status = "CLOSING_VALVE"

    db.add(Command(
        farm_id=farm.id, sector_id=sector.id, run_id=run.id,
        requested_by=current_user.id, command_type="STOP", status="CONFIRMED", confirmed_at=datetime.utcnow()
    ))
    db.commit()
    return {"message": f"Arrêt demandé pour {sector.code}."}


@router.put("/sectors/{sector_id}/configuration")
def update_sector_config(
    sector_id: str,
    payload: SectorConfigRequest,
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    farm, _ = get_authorized_farm(db, admin)
    sector = db.query(Sector).filter(Sector.id == sector_id, Sector.farm_id == farm.id).first()
    if not sector:
        raise HTTPException(status_code=404, detail="Secteur introuvable.")

    sector.irrigation_mode = payload.irrigation_mode
    sector.authorized_manual_duration_min = payload.authorized_manual_duration_min
    db.commit()
    return {"message": f"Configuration de {sector.code} mise à jour.", "irrigation_mode": sector.irrigation_mode}


@router.get("/schedules")
def list_schedules(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    farm, _ = get_authorized_farm(db, current_user)
    schedules = db.query(Schedule).filter(Schedule.farm_id == farm.id).all()
    return [
        {
            "id": s.id,
            "sector_id": s.sector_id,
            "start_time": s.start_time.strftime("%H:%M"),
            "duration_min": s.duration_min,
            "weekdays_mask": s.weekdays_mask,
            "enabled": s.enabled,
            "synced": s.synced,
            "confirmed_config": s.confirmed_config,
        }
        for s in schedules
    ]


@router.put("/schedules/{schedule_id}")
def update_schedule(
    schedule_id: str,
    payload: ScheduleUpdateRequest,
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    farm, _ = get_authorized_farm(db, admin)
    sch = db.query(Schedule).filter(Schedule.id == schedule_id, Schedule.farm_id == farm.id).first()
    if not sch:
        raise HTTPException(status_code=404, detail="Programme introuvable.")

    h, m = map(int, payload.start_time.split(":"))
    sch.start_time = time(h, m)
    sch.duration_min = payload.duration_min
    sch.weekdays_mask = payload.weekdays_mask
    sch.enabled = payload.enabled
    sch.synced = False
    db.commit()
    return {"message": "Programme enregistré (en attente de confirmation radio).", "synced": False}


@router.post("/schedules/{schedule_id}/send")
def send_schedule_to_station(
    schedule_id: str,
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    farm, _ = get_authorized_farm(db, admin)
    sch = db.query(Schedule).filter(Schedule.id == schedule_id, Schedule.farm_id == farm.id).first()
    if not sch:
        raise HTTPException(status_code=404, detail="Programme introuvable.")
    sector = db.query(Sector).filter(Sector.id == sch.sector_id).first()
    if not farm.radio_connected or not sector.radio_online:
        raise HTTPException(status_code=409, detail="Communication radio indisponible")

    sch.synced = True
    sch.confirmed_config = {
        "start_time": sch.start_time.strftime("%H:%M"),
        "duration_min": sch.duration_min,
        "weekdays_mask": sch.weekdays_mask,
        "enabled": sch.enabled,
        "confirmed_at": datetime.utcnow().isoformat(),
    }
    db.add(Command(
        farm_id=farm.id, sector_id=sector.id, requested_by=admin.id,
        command_type="SET_SCHEDULE", payload=sch.confirmed_config, status="CONFIRMED", confirmed_at=datetime.utcnow()
    ))
    db.commit()
    return {"message": f"Programme confirmé par l'horloge {sector.code}.", "synced": True}


@router.post("/stations/sync")
def sync_clocks(
    payload: ClockSyncRequest,
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    farm, _ = get_authorized_farm(db, admin)
    if not farm.radio_connected:
        raise HTTPException(status_code=409, detail="Communication radio indisponible")
    simulator.set_clock(farm.id, payload.day_index, payload.hour, payload.minute)
    db.add(Command(
        farm_id=farm.id, requested_by=admin.id, command_type="SYNC_CLOCK",
        payload=payload.model_dump(), status="CONFIRMED", confirmed_at=datetime.utcnow()
    ))
    db.commit()
    return {"message": "Horloges synchronisées.", "clock": simulator.get_clock(farm.id)}


@router.post("/safety/emergency-stop")
def emergency_stop(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    farm, _ = get_authorized_farm(db, current_user)
    simulator.trigger_emergency_lock(db, farm, "Arrêt d'urgence manuel", alert_type="ARRET_URGENCE", actor_id=current_user.id)
    db.add(Command(
        farm_id=farm.id, requested_by=current_user.id, command_type="EMERGENCY_STOP",
        status="CONFIRMED", confirmed_at=datetime.utcnow()
    ))
    db.commit()
    return {"message": "Arrêt d'urgence déclenché. Installation verrouillée."}


@router.post("/safety/reset")
def reset_safety(admin: User = Depends(require_admin), db: Session = Depends(get_db)):
    farm, _ = get_authorized_farm(db, admin)
    ok, reason = simulator.can_reset_safety(db, farm)
    if not ok:
        raise HTTPException(status_code=409, detail=f"Réinitialisation impossible : {reason}")

    farm.safety_locked = False
    farm.safety_lock_reason = None
    for s in db.query(Sector).filter(Sector.farm_id == farm.id).all():
        if s.status == "FAULT":
            s.status = "IDLE"
    for a in db.query(Alert).filter(Alert.farm_id == farm.id, Alert.status != "RESOLVED").all():
        a.status = "RESOLVED"
        a.resolved_at = datetime.utcnow()

    db.add(Command(
        farm_id=farm.id, requested_by=admin.id, command_type="RESET_LOCK",
        status="CONFIRMED", confirmed_at=datetime.utcnow()
    ))
    db.commit()
    return {"message": "Sécurité réinitialisée. Installation prête."}

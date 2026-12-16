from decimal import Decimal
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session
from app.config import settings
from app.database import get_db
from app.models.models import Alert, IrrigationRun, Sector, User
from app.security.auth import get_current_user, require_admin
from app.security.permissions import get_authorized_farm, get_sector_permission
from app.services.irrigation_engine import simulator

router = APIRouter(prefix="/api", tags=["Exploitation & Supervision"])


class SimulationFaultUpdate(BaseModel):
    reservoir_volume_m3: float | None = None
    current_pressure_bar: float | None = None
    leakage_m3h: float | None = None
    radio_connected: bool | None = None
    filter_fault: bool | None = None
    pump_fault: bool | None = None
    sector_id: str | None = None
    battery_pct: int | None = None
    soil_humidity_pct: float | None = None
    valve_stuck: bool | None = None
    radio_online: bool | None = None


@router.get("/farms/current/dashboard")
def get_dashboard(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    farm, member = get_authorized_farm(db, current_user)
    snapshot = simulator.build_farm_snapshot(db, farm)

    if current_user.role == "USER" and member:
        filtered_sectors = []
        for s_data in snapshot["sectors"]:
            sec = db.query(Sector).filter(Sector.id == s_data["id"]).first()
            perm = get_sector_permission(db, member, sec)
            s_data["permissions"] = {
                "can_view": bool(perm and perm.can_view),
                "can_start_manual": bool(perm and perm.can_start_manual),
                "can_stop": bool(perm and perm.can_stop),
            }
            filtered_sectors.append(s_data)
        snapshot["sectors"] = filtered_sectors
    else:
        for s_data in snapshot["sectors"]:
            s_data["permissions"] = {"can_view": True, "can_start_manual": True, "can_stop": True}

    recent_alerts = (
        db.query(Alert)
        .filter(Alert.farm_id == farm.id)
        .order_by(Alert.created_at.desc())
        .limit(5)
        .all()
    )
    snapshot["alerts"] = [
        {
            "id": a.id,
            "sector_id": a.sector_id,
            "alert_type": a.alert_type,
            "severity": a.severity,
            "message": a.message,
            "status": a.status,
            "created_at": a.created_at.isoformat(),
        }
        for a in recent_alerts
    ]
    return snapshot


@router.get("/history")
def get_history(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    farm, member = get_authorized_farm(db, current_user)
    if member and not member.can_view_history:
        raise HTTPException(status_code=403, detail="Accès à l'historique non autorisé.")

    runs = (
        db.query(IrrigationRun)
        .filter(IrrigationRun.farm_id == farm.id)
        .order_by(IrrigationRun.created_at.desc())
        .limit(50)
        .all()
    )
    sectors_map = {s.id: s for s in db.query(Sector).filter(Sector.farm_id == farm.id).all()}
    return [
        {
            "id": r.id,
            "sector_id": r.sector_id,
            "sector_code": sectors_map[r.sector_id].code if r.sector_id in sectors_map else "?",
            "sector_name": sectors_map[r.sector_id].name if r.sector_id in sectors_map else "?",
            "mode": r.mode,
            "status": r.status,
            "planned_duration_min": r.planned_duration_min,
            "actual_duration_min": float(r.actual_duration_min or 0),
            "estimated_volume_m3": float(r.estimated_volume_m3 or 0),
            "estimated_energy_kwh": float(r.estimated_energy_kwh or 0),
            "provenance": r.provenance,
            "failure_reason": r.failure_reason,
            "started_at": r.started_at.isoformat() if r.started_at else None,
            "ended_at": r.ended_at.isoformat() if r.ended_at else None,
            "created_at": r.created_at.isoformat(),
        }
        for r in runs
    ]


@router.get("/alerts")
def get_alerts(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    farm, member = get_authorized_farm(db, current_user)
    if member and not member.can_view_alerts:
        raise HTTPException(status_code=403, detail="Accès aux alertes non autorisé.")

    alerts = db.query(Alert).filter(Alert.farm_id == farm.id).order_by(Alert.created_at.desc()).limit(50).all()
    return [
        {
            "id": a.id,
            "sector_id": a.sector_id,
            "alert_type": a.alert_type,
            "severity": a.severity,
            "message": a.message,
            "status": a.status,
            "created_at": a.created_at.isoformat(),
            "resolved_at": a.resolved_at.isoformat() if a.resolved_at else None,
        }
        for a in alerts
    ]


@router.post("/simulation/faults")
def update_simulation_faults(
    payload: SimulationFaultUpdate,
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    if settings.APP_ENV != "SIMULATION":
        raise HTTPException(status_code=403, detail="Panneau de simulation indisponible en mode production.")

    farm, _ = get_authorized_farm(db, admin)
    if payload.reservoir_volume_m3 is not None:
        farm.reservoir_volume_m3 = Decimal(str(max(0.0, min(200.0, payload.reservoir_volume_m3))))
    if payload.current_pressure_bar is not None:
        farm.current_pressure_bar = Decimal(str(max(0.0, min(6.0, payload.current_pressure_bar))))
    if payload.leakage_m3h is not None:
        farm.leakage_m3h = Decimal(str(max(0.0, min(20.0, payload.leakage_m3h))))
    if payload.radio_connected is not None:
        farm.radio_connected = payload.radio_connected
    if payload.filter_fault is not None:
        farm.filter_fault = payload.filter_fault
    if payload.pump_fault is not None:
        farm.pump_fault = payload.pump_fault

    if payload.sector_id:
        sec = db.query(Sector).filter(Sector.id == payload.sector_id, Sector.farm_id == farm.id).first()
        if sec:
            if payload.battery_pct is not None:
                sec.battery_pct = max(0, min(100, payload.battery_pct))
            if payload.soil_humidity_pct is not None:
                sec.soil_humidity_pct = Decimal(str(max(0.0, min(100.0, payload.soil_humidity_pct))))
            if payload.valve_stuck is not None:
                sec.valve_stuck = payload.valve_stuck
            if payload.radio_online is not None:
                sec.radio_online = payload.radio_online

    db.commit()
    return {"message": "Paramètres de simulation mis à jour.", "state": simulator.build_farm_snapshot(db, farm)}

import secrets
from datetime import datetime, timedelta
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, EmailStr, Field
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.models import ActivityLog, FarmMember, Sector, SectorPermission, User
from app.security.auth import require_admin
from app.security.permissions import get_authorized_farm

router = APIRouter(prefix="/api/team", tags=["Équipe & Permissions"])


class InviteRequest(BaseModel):
    name: str = Field(min_length=2, max_length=120)
    email: EmailStr
    job_title: str = Field(default="Technicien irrigation", max_length=100)


class SectorPermItem(BaseModel):
    sector_id: str
    can_view: bool = True
    can_start_manual: bool = False
    can_stop: bool = False


class UpdatePermissionsRequest(BaseModel):
    can_view_history: bool = True
    can_view_alerts: bool = True
    sectors: list[SectorPermItem]


class UpdateStatusRequest(BaseModel):
    status: str = Field(pattern="^(ACTIVE|SUSPENDED)$")


@router.get("")
def list_team(admin: User = Depends(require_admin), db: Session = Depends(get_db)):
    farm, _ = get_authorized_farm(db, admin)
    members = db.query(FarmMember).filter(FarmMember.farm_id == farm.id).all()
    sectors = db.query(Sector).filter(Sector.farm_id == farm.id).order_by(Sector.code.asc()).all()

    result = []
    for m in members:
        u = db.query(User).filter(User.id == m.user_id).first()
        if not u:
            continue
        perms_map = {p.sector_id: p for p in m.sector_permissions}
        result.append({
            "member_id": m.id,
            "user_id": u.id,
            "name": u.name,
            "email": u.email,
            "job_title": m.job_title,
            "status": m.status,
            "can_view_history": m.can_view_history,
            "can_view_alerts": m.can_view_alerts,
            "sectors": [
                {
                    "sector_id": s.id,
                    "sector_code": s.code,
                    "sector_name": s.name,
                    "can_view": bool(perms_map[s.id].can_view) if s.id in perms_map else False,
                    "can_start_manual": bool(perms_map[s.id].can_start_manual) if s.id in perms_map else False,
                    "can_stop": bool(perms_map[s.id].can_stop) if s.id in perms_map else False,
                }
                for s in sectors
            ],
        })
    return result


@router.post("/invite", status_code=201)
def invite_member(payload: InviteRequest, admin: User = Depends(require_admin), db: Session = Depends(get_db)):
    farm, _ = get_authorized_farm(db, admin)
    email = payload.email.lower().strip()

    if db.query(User).filter(User.email == email).first():
        raise HTTPException(status_code=400, detail="Un compte avec cette adresse e-mail existe déjà.")

    token = secrets.token_urlsafe(24)
    user = User(name=payload.name.strip(), email=email, role="USER", status="INVITED")
    db.add(user)
    db.flush()

    member = FarmMember(
        farm_id=farm.id,
        user_id=user.id,
        invited_by=admin.id,
        status="INVITED",
        job_title=payload.job_title.strip(),
        can_view_history=True,
        can_view_alerts=True,
        invitation_token_hash=token,
        invitation_expires_at=datetime.utcnow() + timedelta(days=7),
    )
    db.add(member)
    db.flush()

    sectors = db.query(Sector).filter(Sector.farm_id == farm.id).all()
    for s in sectors:
        db.add(SectorPermission(
            farm_member_id=member.id, sector_id=s.id, can_view=True, can_start_manual=False, can_stop=False
        ))

    db.add(ActivityLog(
        farm_id=farm.id, actor_id=admin.id, action="INVITE_MEMBER",
        resource_type="USER", resource_id=user.id, result="INVITED", details={"email": email}
    ))
    db.commit()

    return {
        "message": f"Invitation créée pour {user.name}.",
        "activation_link": f"http://localhost:5173/activate?token={token}",
        "user_id": user.id,
    }


@router.put("/{user_id}/permissions")
def update_permissions(
    user_id: str,
    payload: UpdatePermissionsRequest,
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    farm, _ = get_authorized_farm(db, admin)
    member = db.query(FarmMember).filter(FarmMember.farm_id == farm.id, FarmMember.user_id == user_id).first()
    if not member:
        raise HTTPException(status_code=404, detail="Membre introuvable dans cette exploitation.")

    member.can_view_history = payload.can_view_history
    member.can_view_alerts = payload.can_view_alerts

    for item in payload.sectors:
        sec = db.query(Sector).filter(Sector.id == item.sector_id, Sector.farm_id == farm.id).first()
        if not sec:
            continue
        perm = db.query(SectorPermission).filter(
            SectorPermission.farm_member_id == member.id, SectorPermission.sector_id == sec.id
        ).first()
        if perm:
            perm.can_view = item.can_view
            perm.can_start_manual = item.can_start_manual
            perm.can_stop = item.can_stop
        else:
            db.add(SectorPermission(
                farm_member_id=member.id,
                sector_id=sec.id,
                can_view=item.can_view,
                can_start_manual=item.can_start_manual,
                can_stop=item.can_stop,
            ))

    db.commit()
    return {"message": "Permissions mises à jour avec succès."}


@router.patch("/{user_id}/status")
def update_member_status(
    user_id: str,
    payload: UpdateStatusRequest,
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    farm, _ = get_authorized_farm(db, admin)
    member = db.query(FarmMember).filter(FarmMember.farm_id == farm.id, FarmMember.user_id == user_id).first()
    if not member:
        raise HTTPException(status_code=404, detail="Membre introuvable.")
    user = db.query(User).filter(User.id == user_id).first()
    member.status = payload.status
    if user:
        user.status = payload.status
    db.commit()
    return {"message": f"Statut mis à jour : {payload.status}."}

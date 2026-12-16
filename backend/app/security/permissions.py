from fastapi import HTTPException, status
from sqlalchemy.orm import Session
from app.models.models import Farm, FarmMember, Sector, SectorPermission, User


def get_authorized_farm(db: Session, user: User, farm_id: str | None = None) -> tuple[Farm, FarmMember | None]:
    if user.role == "ADMIN":
        query = db.query(Farm).filter(Farm.owner_id == user.id)
        if farm_id:
            query = query.filter(Farm.id == farm_id)
        farm = query.first()
        if not farm:
            raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Exploitation non autorisée.")
        return farm, None

    query = db.query(FarmMember).filter(FarmMember.user_id == user.id, FarmMember.status == "ACTIVE")
    if farm_id:
        query = query.filter(FarmMember.farm_id == farm_id)
    member = query.first()
    if not member:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Accès à cette exploitation refusé.")

    farm = db.query(Farm).filter(Farm.id == member.farm_id).first()
    if not farm:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Exploitation introuvable.")
    return farm, member


def get_sector_permission(db: Session, member: FarmMember | None, sector: Sector) -> SectorPermission | None:
    if member is None:
        return None
    return (
        db.query(SectorPermission)
        .filter(SectorPermission.farm_member_id == member.id, SectorPermission.sector_id == sector.id)
        .first()
    )

from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.models import Farm, FarmMember, Sector, User
from app.schemas.auth import (
    ActivateRequest, AuthResponse, ForgotPasswordRequest, LoginRequest, RegisterRequest, UserOut
)
from app.security.auth import create_access_token, get_current_user, hash_password, verify_password

router = APIRouter(prefix="/api/auth", tags=["Authentification"])


def _get_user_farm_id(db: Session, user: User) -> str | None:
    if user.role == "ADMIN":
        farm = db.query(Farm).filter(Farm.owner_id == user.id).first()
        return farm.id if farm else None
    member = db.query(FarmMember).filter(FarmMember.user_id == user.id, FarmMember.status == "ACTIVE").first()
    return member.farm_id if member else None


@router.post("/register", response_model=AuthResponse, status_code=status.HTTP_201_CREATED)
def register(payload: RegisterRequest, db: Session = Depends(get_db)):
    if db.query(User).filter(User.email == payload.email.lower()).first():
        raise HTTPException(status_code=400, detail="Cette adresse e-mail est déjà utilisée.")

    user = User(
        name=payload.name.strip(),
        email=payload.email.lower().strip(),
        password_hash=hash_password(payload.password),
        role="ADMIN",
        status="ACTIVE",
    )
    db.add(user)
    db.flush()

    farm = Farm(owner_id=user.id, name=payload.farm_name.strip(), location=payload.location.strip())
    db.add(farm)
    db.flush()

    defaults = [
        ("EV1", "Secteur 1", "Tomate", 2.0, 20.0, 30, 38.0),
        ("EV2", "Secteur 2", "Tomate", 2.5, 18.0, 45, 23.0),
        ("EV3", "Secteur 3", "Poivron", 3.5, 22.0, 60, 44.0),
    ]
    for code, name, crop, area, flow, dur, hum in defaults:
        db.add(Sector(
            farm_id=farm.id, code=code, name=name, crop=crop,
            area_ha=area, nominal_flow_m3h=flow, authorized_manual_duration_min=dur,
            soil_humidity_pct=hum,
        ))
    db.commit()

    token = create_access_token(user.id, user.role)
    return AuthResponse(
        access_token=token,
        user=UserOut(id=user.id, name=user.name, email=user.email, role=user.role, status=user.status, farm_id=farm.id),
    )


@router.post("/login", response_model=AuthResponse)
def login(payload: LoginRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == payload.email.lower().strip()).first()
    if not user or not verify_password(payload.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Adresse e-mail ou mot de passe incorrect.")
    if user.status != "ACTIVE":
        raise HTTPException(status_code=403, detail="Votre compte n'est pas actif.")

    farm_id = _get_user_farm_id(db, user)
    token = create_access_token(user.id, user.role)
    return AuthResponse(
        access_token=token,
        user=UserOut(id=user.id, name=user.name, email=user.email, role=user.role, status=user.status, farm_id=farm_id),
    )


@router.post("/logout")
def logout():
    return {"message": "Déconnexion effectuée."}


@router.get("/me", response_model=UserOut)
def me(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    farm_id = _get_user_farm_id(db, current_user)
    return UserOut(
        id=current_user.id,
        name=current_user.name,
        email=current_user.email,
        role=current_user.role,
        status=current_user.status,
        farm_id=farm_id,
    )


@router.post("/forgot-password")
def forgot_password(payload: ForgotPasswordRequest):
    return {"message": "Si un compte existe pour cette adresse, un lien de réinitialisation a été généré."}


@router.post("/activate")
def activate_invitation(payload: ActivateRequest, db: Session = Depends(get_db)):
    member = db.query(FarmMember).filter(FarmMember.invitation_token_hash == payload.token).first()
    if not member or (member.invitation_expires_at and member.invitation_expires_at < datetime.utcnow()):
        raise HTTPException(status_code=400, detail="Lien d'invitation invalide ou expiré.")
    user = db.query(User).filter(User.id == member.user_id).first()
    user.password_hash = hash_password(payload.password)
    user.status = "ACTIVE"
    member.status = "ACTIVE"
    member.invitation_token_hash = None
    db.commit()
    return {"message": "Compte activé avec succès."}

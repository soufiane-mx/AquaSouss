from datetime import time
from sqlalchemy import create_engine, text
from app.config import settings
from app.database import Base, SessionLocal, engine
from app.models.models import Farm, FarmMember, Schedule, Sector, SectorPermission, User
from app.security.auth import hash_password


def ensure_database_exists():
    base_url, db_name = settings.DATABASE_URL.rsplit("/", 1)
    tmp_engine = create_engine(base_url, future=True)
    with tmp_engine.connect() as conn:
        conn.execute(text(f"CREATE DATABASE IF NOT EXISTS `{db_name}` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci"))
        conn.commit()
    tmp_engine.dispose()


def run_seed():
    ensure_database_exists()
    Base.metadata.create_all(bind=engine)

    db = SessionLocal()
    try:
        if db.query(User).filter(User.email == "rachid@domaine-souss.ma").first():
            print("Seed deja present : Domaine Souss Nord.")
            return

        rachid = User(
            id="usr_rachid",
            name="Rachid",
            email="rachid@domaine-souss.ma",
            password_hash=hash_password("Admin1234!"),
            role="ADMIN",
            status="ACTIVE",
        )
        youssef = User(
            id="usr_youssef",
            name="Youssef",
            email="youssef@domaine-souss.ma",
            password_hash=hash_password("User1234!"),
            role="USER",
            status="ACTIVE",
        )
        db.add_all([rachid, youssef])
        db.flush()

        farm = Farm(
            id="frm_souss_nord",
            owner_id=rachid.id,
            name="Domaine Souss Nord",
            location="Souss-Massa, Maroc",
            reservoir_capacity_m3=200.00,
            reservoir_volume_m3=160.00,
            nominal_pressure_bar=2.40,
            pump_capacity_m3h=25.00,
            pump_efficiency=0.70,
        )
        db.add(farm)
        db.flush()

        s1 = Sector(
            id="sec_ev1", farm_id=farm.id, code="EV1", name="Secteur 1", crop="Tomate",
            area_ha=2.0, nominal_flow_m3h=20.0, irrigation_mode="MANUAL",
            authorized_manual_duration_min=30, soil_humidity_pct=38.0, battery_pct=100,
        )
        s2 = Sector(
            id="sec_ev2", farm_id=farm.id, code="EV2", name="Secteur 2", crop="Tomate",
            area_ha=2.5, nominal_flow_m3h=18.0, irrigation_mode="MANUAL",
            authorized_manual_duration_min=45, soil_humidity_pct=23.0, battery_pct=100,
        )
        s3 = Sector(
            id="sec_ev3", farm_id=farm.id, code="EV3", name="Secteur 3", crop="Poivron",
            area_ha=3.5, nominal_flow_m3h=22.0, irrigation_mode="MANUAL",
            authorized_manual_duration_min=60, soil_humidity_pct=44.0, battery_pct=100,
        )
        db.add_all([s1, s2, s3])
        db.flush()

        for sec, st, dur in [(s1, time(6, 0), 30), (s2, time(6, 30), 45), (s3, time(7, 15), 60)]:
            db.add(Schedule(
                farm_id=farm.id, sector_id=sec.id, created_by=rachid.id,
                start_time=st, duration_min=dur, weekdays_mask=21, enabled=False, synced=False,
            ))

        member = FarmMember(
            id="mem_youssef", farm_id=farm.id, user_id=youssef.id, invited_by=rachid.id,
            status="ACTIVE", job_title="Technicien irrigation", can_view_history=True, can_view_alerts=True,
        )
        db.add(member)
        db.flush()

        db.add_all([
            SectorPermission(farm_member_id=member.id, sector_id=s1.id, can_view=True, can_start_manual=True, can_stop=True),
            SectorPermission(farm_member_id=member.id, sector_id=s2.id, can_view=True, can_start_manual=False, can_stop=False),
            SectorPermission(farm_member_id=member.id, sector_id=s3.id, can_view=False, can_start_manual=False, can_stop=False),
        ])
        db.commit()
        print("Seed termine : Domaine Souss Nord, Rachid (ADMIN) et Youssef (USER) crees.")
    finally:
        db.close()


if __name__ == "__main__":
    run_seed()

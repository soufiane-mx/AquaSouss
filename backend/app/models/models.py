import uuid
from datetime import datetime, time
from sqlalchemy import (
    Boolean, Column, DateTime, Enum, ForeignKey, Integer, JSON, Numeric, String, Text, Time, UniqueConstraint
)
from sqlalchemy.orm import relationship
from app.database import Base


def new_id(prefix: str) -> str:
    return f"{prefix}_{uuid.uuid4().hex[:12]}"


class User(Base):
    __tablename__ = "users"

    id = Column(String(50), primary_key=True, default=lambda: new_id("usr"))
    name = Column(String(120), nullable=False)
    email = Column(String(190), unique=True, nullable=False, index=True)
    password_hash = Column(String(255), nullable=True)
    role = Column(Enum("ADMIN", "USER", name="user_role"), nullable=False)
    status = Column(Enum("INVITED", "ACTIVE", "SUSPENDED", name="user_status"), nullable=False, default="INVITED")
    phone = Column(String(30), nullable=True)
    locale = Column(String(10), nullable=False, default="fr")
    reset_token_hash = Column(String(255), nullable=True)
    reset_token_expires_at = Column(DateTime, nullable=True)
    created_at = Column(DateTime, nullable=False, default=datetime.utcnow)


class Farm(Base):
    __tablename__ = "farms"

    id = Column(String(50), primary_key=True, default=lambda: new_id("frm"))
    owner_id = Column(String(50), ForeignKey("users.id"), nullable=False)
    name = Column(String(120), nullable=False)
    location = Column(String(120), nullable=False)
    timezone = Column(String(64), nullable=False, default="Africa/Casablanca")
    operating_mode = Column(Enum("SIMULATION", "IOT", name="operating_mode"), nullable=False, default="SIMULATION")
    reservoir_capacity_m3 = Column(Numeric(10, 2), nullable=False, default=200.00)
    reservoir_volume_m3 = Column(Numeric(10, 2), nullable=False, default=160.00)
    nominal_pressure_bar = Column(Numeric(5, 2), nullable=False, default=2.40)
    current_pressure_bar = Column(Numeric(5, 2), nullable=False, default=0.00)
    pump_capacity_m3h = Column(Numeric(6, 2), nullable=False, default=25.00)
    pump_efficiency = Column(Numeric(4, 2), nullable=False, default=0.70)
    leakage_m3h = Column(Numeric(6, 2), nullable=False, default=0.00)
    pump_on = Column(Boolean, nullable=False, default=False)
    radio_connected = Column(Boolean, nullable=False, default=True)
    filter_fault = Column(Boolean, nullable=False, default=False)
    pump_fault = Column(Boolean, nullable=False, default=False)
    safety_locked = Column(Boolean, nullable=False, default=False)
    safety_lock_reason = Column(String(255), nullable=True)
    created_at = Column(DateTime, nullable=False, default=datetime.utcnow)

    sectors = relationship("Sector", back_populates="farm")


class FarmMember(Base):
    __tablename__ = "farm_members"
    __table_args__ = (UniqueConstraint("farm_id", "user_id"),)

    id = Column(String(50), primary_key=True, default=lambda: new_id("mem"))
    farm_id = Column(String(50), ForeignKey("farms.id"), nullable=False)
    user_id = Column(String(50), ForeignKey("users.id"), nullable=False)
    invited_by = Column(String(50), ForeignKey("users.id"), nullable=False)
    status = Column(Enum("INVITED", "ACTIVE", "SUSPENDED", name="member_status"), nullable=False, default="INVITED")
    job_title = Column(String(100), nullable=True)
    can_view_history = Column(Boolean, nullable=False, default=True)
    can_view_alerts = Column(Boolean, nullable=False, default=True)
    invitation_token_hash = Column(String(255), nullable=True)
    invitation_expires_at = Column(DateTime, nullable=True)

    sector_permissions = relationship("SectorPermission", back_populates="member", cascade="all, delete-orphan")


class Sector(Base):
    __tablename__ = "sectors"

    id = Column(String(50), primary_key=True, default=lambda: new_id("sec"))
    farm_id = Column(String(50), ForeignKey("farms.id"), nullable=False)
    code = Column(String(10), nullable=False)
    name = Column(String(100), nullable=False)
    crop = Column(String(100), nullable=False)
    area_ha = Column(Numeric(10, 2), nullable=False)
    nominal_flow_m3h = Column(Numeric(10, 2), nullable=False)
    irrigation_mode = Column(Enum("MANUAL", "AUTOMATIC", name="sector_mode"), nullable=False, default="MANUAL")
    authorized_manual_duration_min = Column(Integer, nullable=False, default=30)
    soil_humidity_pct = Column(Numeric(5, 2), nullable=False, default=35.00)
    battery_pct = Column(Integer, nullable=False, default=100)
    valve_open = Column(Boolean, nullable=False, default=False)
    valve_stuck = Column(Boolean, nullable=False, default=False)
    radio_online = Column(Boolean, nullable=False, default=True)
    status = Column(
        Enum("IDLE", "REQUESTED", "QUEUED", "OPENING_VALVE", "IRRIGATING", "STOPPING_PUMP", "CLOSING_VALVE", "FAULT", name="sector_status"),
        nullable=False,
        default="IDLE",
    )

    farm = relationship("Farm", back_populates="sectors")


class SectorPermission(Base):
    __tablename__ = "sector_permissions"
    __table_args__ = (UniqueConstraint("farm_member_id", "sector_id"),)

    id = Column(String(50), primary_key=True, default=lambda: new_id("prm"))
    farm_member_id = Column(String(50), ForeignKey("farm_members.id", ondelete="CASCADE"), nullable=False)
    sector_id = Column(String(50), ForeignKey("sectors.id", ondelete="CASCADE"), nullable=False)
    can_view = Column(Boolean, nullable=False, default=True)
    can_start_manual = Column(Boolean, nullable=False, default=False)
    can_stop = Column(Boolean, nullable=False, default=False)

    member = relationship("FarmMember", back_populates="sector_permissions")


class Schedule(Base):
    __tablename__ = "schedules"

    id = Column(String(50), primary_key=True, default=lambda: new_id("sch"))
    farm_id = Column(String(50), ForeignKey("farms.id"), nullable=False)
    sector_id = Column(String(50), ForeignKey("sectors.id"), nullable=False, unique=True)
    created_by = Column(String(50), ForeignKey("users.id"), nullable=False)
    start_time = Column(Time, nullable=False, default=time(6, 0))
    duration_min = Column(Integer, nullable=False, default=30)
    weekdays_mask = Column(Integer, nullable=False, default=127)
    enabled = Column(Boolean, nullable=False, default=False)
    synced = Column(Boolean, nullable=False, default=False)
    confirmed_config = Column(JSON, nullable=True)
    updated_at = Column(DateTime, nullable=False, default=datetime.utcnow, onupdate=datetime.utcnow)


class IrrigationRun(Base):
    __tablename__ = "irrigation_runs"

    id = Column(String(50), primary_key=True, default=lambda: new_id("run"))
    farm_id = Column(String(50), ForeignKey("farms.id"), nullable=False)
    sector_id = Column(String(50), ForeignKey("sectors.id"), nullable=False)
    initiated_by = Column(String(50), ForeignKey("users.id"), nullable=True)
    mode = Column(Enum("MANUAL", "AUTOMATIC", name="run_mode"), nullable=False)
    status = Column(
        Enum("REQUESTED", "QUEUED", "OPENING_VALVE", "IRRIGATING", "STOPPING_PUMP", "CLOSING_VALVE", "COMPLETED", "CANCELLED", "FAILED", name="run_status"),
        nullable=False,
        default="REQUESTED",
    )
    planned_duration_min = Column(Integer, nullable=False)
    actual_duration_min = Column(Numeric(10, 2), default=0.00)
    estimated_volume_m3 = Column(Numeric(12, 3), default=0.000)
    estimated_energy_kwh = Column(Numeric(12, 3), default=0.000)
    provenance = Column(Enum("SIMULATED", "REAL", "ESTIMATED", name="data_provenance"), nullable=False, default="SIMULATED")
    failure_reason = Column(String(255), nullable=True)
    started_at = Column(DateTime, nullable=True)
    ended_at = Column(DateTime, nullable=True)
    created_at = Column(DateTime, nullable=False, default=datetime.utcnow)


class Command(Base):
    __tablename__ = "commands"

    id = Column(String(50), primary_key=True, default=lambda: new_id("cmd"))
    farm_id = Column(String(50), ForeignKey("farms.id"), nullable=False)
    sector_id = Column(String(50), ForeignKey("sectors.id"), nullable=True)
    run_id = Column(String(50), ForeignKey("irrigation_runs.id"), nullable=True)
    requested_by = Column(String(50), ForeignKey("users.id"), nullable=True)
    command_type = Column(
        Enum("START", "STOP", "EMERGENCY_STOP", "RESET_LOCK", "SET_SCHEDULE", "SYNC_CLOCK", name="command_type"),
        nullable=False,
    )
    payload = Column(JSON, nullable=True)
    status = Column(Enum("PENDING", "SENT", "CONFIRMED", "REJECTED", "TIMEOUT", name="command_status"), nullable=False, default="PENDING")
    response_message = Column(Text, nullable=True)
    created_at = Column(DateTime, nullable=False, default=datetime.utcnow)
    confirmed_at = Column(DateTime, nullable=True)


class Alert(Base):
    __tablename__ = "alerts"

    id = Column(String(50), primary_key=True, default=lambda: new_id("alt"))
    farm_id = Column(String(50), ForeignKey("farms.id"), nullable=False)
    sector_id = Column(String(50), ForeignKey("sectors.id"), nullable=True)
    alert_type = Column(String(60), nullable=False)
    severity = Column(Enum("INFO", "WARNING", "CRITICAL", name="alert_severity"), nullable=False)
    message = Column(Text, nullable=False)
    status = Column(Enum("NEW", "ACKNOWLEDGED", "RESOLVED", name="alert_status"), nullable=False, default="NEW")
    created_at = Column(DateTime, nullable=False, default=datetime.utcnow)
    resolved_at = Column(DateTime, nullable=True)


class ActivityLog(Base):
    __tablename__ = "activity_logs"

    id = Column(String(50), primary_key=True, default=lambda: new_id("log"))
    farm_id = Column(String(50), ForeignKey("farms.id"), nullable=True)
    actor_id = Column(String(50), ForeignKey("users.id"), nullable=True)
    action = Column(String(80), nullable=False)
    resource_type = Column(String(60), nullable=False)
    resource_id = Column(String(50), nullable=True)
    result = Column(String(30), nullable=False)
    details = Column(JSON, nullable=True)
    created_at = Column(DateTime, nullable=False, default=datetime.utcnow)

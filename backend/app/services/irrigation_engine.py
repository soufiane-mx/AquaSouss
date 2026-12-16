import asyncio
from datetime import datetime
from decimal import Decimal
from sqlalchemy.orm import Session
from app.database import SessionLocal
from app.models.models import ActivityLog, Alert, Command, Farm, IrrigationRun, Schedule, Sector, User
from app.services.ws_manager import ws_manager


class IrrigationSimulator:
    def __init__(self):
        self.running = False
        self._task: asyncio.Task | None = None
        self.farm_clocks: dict[str, int] = {}
        self.stage_timers: dict[str, int] = {}
        self.last_auto_trigger: dict[str, int] = {}

    def get_clock(self, farm_id: str) -> dict:
        total_min = self.farm_clocks.setdefault(farm_id, 355)
        day = total_min // 1440
        minute_of_day = total_min % 1440
        days = ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"]
        return {
            "total_minutes": total_min,
            "day_index": day,
            "day_label": days[day],
            "time_str": f"{minute_of_day // 60:02d}:{minute_of_day % 60:02d}",
        }

    def set_clock(self, farm_id: str, day_index: int, hour: int, minute: int):
        self.farm_clocks[farm_id] = (day_index % 7) * 1440 + (hour % 24) * 60 + (minute % 60)

    def start(self):
        if not self.running:
            self.running = True
            self._task = asyncio.create_task(self._loop())

    async def stop(self):
        self.running = False
        if self._task:
            self._task.cancel()
            try:
                await self._task
            except asyncio.CancelledError:
                pass

    def _create_alert(self, db: Session, farm_id: str, alert_type: str, severity: str, message: str, sector_id: str | None = None):
        existing = (
            db.query(Alert)
            .filter(
                Alert.farm_id == farm_id,
                Alert.alert_type == alert_type,
                Alert.sector_id == sector_id,
                Alert.status == "NEW",
            )
            .first()
        )
        if not existing:
            db.add(Alert(farm_id=farm_id, sector_id=sector_id, alert_type=alert_type, severity=severity, message=message))

    def _evaluate_field_warnings(self, db: Session, farm: Farm):
        """Avertissements préventifs basés sur des hypothèses réelles de terrain (sans blocage immédiat)."""
        tank_vol = float(farm.reservoir_volume_m3)
        tank_cap = float(farm.reservoir_capacity_m3)
        if 10.0 < tank_vol <= (tank_cap * 0.20):
            self._create_alert(
                db, farm.id, "BASSIN_BAS", "WARNING",
                f"Niveau du bassin bas ({tank_vol:.1f} m³). Prévoir le remplissage avant le seuil critique (10 m³)."
            )

        sectors = db.query(Sector).filter(Sector.farm_id == farm.id).all()
        for s in sectors:
            if 10 < s.battery_pct <= 20:
                self._create_alert(
                    db, farm.id, "BATTERIE_FAIBLE", "WARNING",
                    f"Batterie faible sur l'horloge {s.code} ({s.battery_pct}%). Remplacement ou recharge conseillé.",
                    sector_id=s.id,
                )
            if not s.radio_online:
                self._create_alert(
                    db, farm.id, "PERTE_RADIO_STATION", "WARNING",
                    f"Perte de liaison LoRa avec l'horloge {s.code}. Vérifier l'alimentation ou l'antenne.",
                    sector_id=s.id,
                )

    def check_farm_safety(self, db: Session, farm: Farm, active_sector: Sector | None = None) -> tuple[str, str] | None:
        """Retourne (alert_type, message) en cas de défaut critique terrain."""
        if farm.safety_locked:
            return ("SAFETY_LOCK", farm.safety_lock_reason or "Installation verrouillée")
        if not farm.radio_connected:
            return ("PERTE_RADIO_MAITRE", "Communication radio LoRa indisponible sur le maître ESP32.")
        if float(farm.reservoir_volume_m3) <= 10.0:
            return ("BASSIN_CRITIQUE", "Niveau du bassin critique (<= 10 m³) : arrêt pompe pour éviter la marche à sec.")
        if farm.filter_fault:
            return ("FILTRE_COLMATE", "Filtre colmaté détecté : nettoyage requis pour protéger les goutteurs.")
        if farm.pump_fault:
            return ("PANNE_POMPE", "Panne pompe principale PM (disjonction / défaut moteur).")
        if float(farm.leakage_m3h) > 5.0:
            return ("FUITE_CONDUITE", f"Fuite ou casse de conduite détectée (sur-débit +{float(farm.leakage_m3h):.1f} m³/h).")
        if active_sector:
            if not active_sector.radio_online:
                return ("PERTE_RADIO_STATION", f"Communication radio indisponible sur {active_sector.code}.")
            if active_sector.battery_pct <= 10:
                return ("BATTERIE_CRITIQUE", f"Batterie critique sur {active_sector.code} ({active_sector.battery_pct}%).")
        return None

    def trigger_emergency_lock(self, db: Session, farm: Farm, reason: str, alert_type: str = "SAFETY_LOCK", actor_id: str | None = None, sector_id: str | None = None):
        farm.pump_on = False
        farm.safety_locked = True
        farm.safety_lock_reason = reason

        sectors = db.query(Sector).filter(Sector.farm_id == farm.id).all()
        for s in sectors:
            s.valve_open = False
            s.status = "FAULT" if alert_type != "ARRET_URGENCE" else "IDLE"

        active_runs = (
            db.query(IrrigationRun)
            .filter(
                IrrigationRun.farm_id == farm.id,
                IrrigationRun.status.in_(["REQUESTED", "QUEUED", "OPENING_VALVE", "IRRIGATING", "STOPPING_PUMP", "CLOSING_VALVE"]),
            )
            .all()
        )
        for run in active_runs:
            run.status = "FAILED" if alert_type != "ARRET_URGENCE" else "CANCELLED"
            run.failure_reason = reason
            run.ended_at = datetime.utcnow()

        self._create_alert(db, farm.id, alert_type, "CRITICAL", reason, sector_id=sector_id)
        db.add(ActivityLog(
            farm_id=farm.id, actor_id=actor_id, action=alert_type,
            resource_type="FARM", resource_id=farm.id, result="LOCKED", details={"reason": reason}
        ))

    def can_reset_safety(self, db: Session, farm: Farm) -> tuple[bool, str]:
        if not farm.radio_connected:
            return False, "Communication radio indisponible"
        if float(farm.reservoir_volume_m3) <= 10.0:
            return False, "Niveau du bassin critique (<= 10 m³)"
        if farm.filter_fault:
            return False, "Filtre toujours colmaté"
        if farm.pump_fault:
            return False, "Panne pompe toujours active"
        if float(farm.leakage_m3h) > 5.0:
            return False, "Fuite hydraulique non résolue"
        open_valves = db.query(Sector).filter(Sector.farm_id == farm.id, Sector.valve_open == True).count()
        if open_valves > 0:
            return False, "Toutes les vannes doivent être fermées"
        return True, "OK"

    async def _loop(self):
        while self.running:
            try:
                await self._tick()
            except Exception as exc:
                print(f"[Simulator] Erreur tick: {exc}")
            await asyncio.sleep(1.0)

    async def _tick(self):
        db = SessionLocal()
        try:
            farms = db.query(Farm).filter(Farm.operating_mode == "SIMULATION").all()
            for farm in farms:
                total_min = (self.farm_clocks.setdefault(farm.id, 355) + 1) % 10080
                self.farm_clocks[farm.id] = total_min
                day_idx = total_min // 1440
                min_of_day = total_min % 1440

                self._evaluate_field_warnings(db, farm)

                if not farm.safety_locked:
                    fault = self.check_farm_safety(db, farm)
                    if fault:
                        self.trigger_emergency_lock(db, farm, fault[1], alert_type=fault[0])
                    else:
                        self._check_automatic_schedules(db, farm, day_idx, min_of_day, total_min)

                await self._process_farm_runs(db, farm)
                db.commit()
                await ws_manager.broadcast_farm(farm.id, self.build_farm_snapshot(db, farm))
        finally:
            db.close()

    def _check_automatic_schedules(self, db: Session, farm: Farm, day_idx: int, min_of_day: int, total_min: int):
        schedules = db.query(Schedule).filter(Schedule.farm_id == farm.id, Schedule.enabled == True, Schedule.synced == True).all()
        for sch in schedules:
            sector = db.query(Sector).filter(Sector.id == sch.sector_id).first()
            if not sector or sector.irrigation_mode != "AUTOMATIC":
                continue
            sch_min = sch.start_time.hour * 60 + sch.start_time.minute
            day_match = bool(sch.weekdays_mask & (1 << day_idx))
            if day_match and min_of_day == sch_min and self.last_auto_trigger.get(sector.id) != total_min:
                self.last_auto_trigger[sector.id] = total_min
                exists = db.query(IrrigationRun).filter(
                    IrrigationRun.sector_id == sector.id,
                    IrrigationRun.status.in_(["REQUESTED", "QUEUED", "OPENING_VALVE", "IRRIGATING"]),
                ).first()
                if not exists:
                    db.add(IrrigationRun(
                        farm_id=farm.id,
                        sector_id=sector.id,
                        initiated_by=None,
                        mode="AUTOMATIC",
                        status="QUEUED",
                        planned_duration_min=sch.duration_min,
                        provenance="SIMULATED",
                    ))
                    sector.status = "QUEUED"

    async def _process_farm_runs(self, db: Session, farm: Farm):
        active_run = (
            db.query(IrrigationRun)
            .filter(
                IrrigationRun.farm_id == farm.id,
                IrrigationRun.status.in_(["OPENING_VALVE", "IRRIGATING", "STOPPING_PUMP", "CLOSING_VALVE"]),
            )
            .order_by(IrrigationRun.created_at.asc())
            .first()
        )

        if not active_run:
            if farm.safety_locked:
                return
            next_run = (
                db.query(IrrigationRun)
                .filter(IrrigationRun.farm_id == farm.id, IrrigationRun.status == "QUEUED")
                .order_by(IrrigationRun.created_at.asc())
                .first()
            )
            if next_run:
                sector = db.query(Sector).filter(Sector.id == next_run.sector_id).first()
                fault = self.check_farm_safety(db, farm, sector)
                if fault:
                    next_run.status = "FAILED"
                    next_run.failure_reason = fault[1]
                    next_run.ended_at = datetime.utcnow()
                    if sector:
                        sector.status = "IDLE"
                    self._create_alert(db, farm.id, fault[0], "CRITICAL", fault[1], sector_id=sector.id if sector else None)
                    return
                next_run.status = "OPENING_VALVE"
                next_run.started_at = datetime.utcnow()
                sector.status = "OPENING_VALVE"
                self.stage_timers[next_run.id] = 0
                db.add(Command(
                    farm_id=farm.id, sector_id=sector.id, run_id=next_run.id,
                    requested_by=next_run.initiated_by, command_type="START",
                    payload={"duration_min": next_run.planned_duration_min}, status="SENT"
                ))
            return

        sector = db.query(Sector).filter(Sector.id == active_run.sector_id).first()
        fault = self.check_farm_safety(db, farm, sector)
        if fault:
            self.trigger_emergency_lock(db, farm, fault[1], alert_type=fault[0], sector_id=sector.id if sector else None)
            return

        timer = self.stage_timers.get(active_run.id, 0) + 1
        self.stage_timers[active_run.id] = timer

        if active_run.status == "OPENING_VALVE":
            if timer >= 2:
                if sector.valve_stuck or not sector.radio_online:
                    self.trigger_emergency_lock(
                        db, farm,
                        f"Électrovanne {sector.code} bloquée ou non confirmée : démarrage pompe annulé.",
                        alert_type="VANNE_BLOQUEE",
                        sector_id=sector.id,
                    )
                    return
                sector.valve_open = True
                sector.status = "IRRIGATING"
                farm.pump_on = True
                active_run.status = "IRRIGATING"
                self.stage_timers[active_run.id] = 0
                cmd = db.query(Command).filter(Command.run_id == active_run.id, Command.command_type == "START").first()
                if cmd:
                    cmd.status = "CONFIRMED"
                    cmd.confirmed_at = datetime.utcnow()

        elif active_run.status == "IRRIGATING":
            dt_hours = 1.0 / 60.0
            flow = float(sector.nominal_flow_m3h)
            total_q = flow + float(farm.leakage_m3h)

            vol_step = flow * dt_hours
            tank_step = total_q * dt_hours

            farm.reservoir_volume_m3 = Decimal(str(max(0.0, float(farm.reservoir_volume_m3) - tank_step)))
            active_run.actual_duration_min = Decimal(str(float(active_run.actual_duration_min or 0) + 1.0))
            active_run.estimated_volume_m3 = Decimal(str(round(float(active_run.estimated_volume_m3 or 0) + vol_step, 3)))
            active_run.estimated_energy_kwh = Decimal("0.000")

            if float(active_run.actual_duration_min) >= active_run.planned_duration_min:
                farm.pump_on = False
                active_run.status = "STOPPING_PUMP"
                sector.status = "STOPPING_PUMP"
                self.stage_timers[active_run.id] = 0

        elif active_run.status == "STOPPING_PUMP":
            active_run.status = "CLOSING_VALVE"
            sector.status = "CLOSING_VALVE"

        elif active_run.status == "CLOSING_VALVE":
            sector.valve_open = False
            sector.status = "IDLE"
            active_run.status = "COMPLETED"
            active_run.ended_at = datetime.utcnow()
            self.stage_timers.pop(active_run.id, None)

    def build_farm_snapshot(self, db: Session, farm: Farm) -> dict:
        sectors = db.query(Sector).filter(Sector.farm_id == farm.id).order_by(Sector.code.asc()).all()
        active_sector = next((s for s in sectors if s.valve_open), None)
        current_flow = round(float(active_sector.nominal_flow_m3h) + float(farm.leakage_m3h), 2) if (farm.pump_on and active_sector) else 0.0

        active_runs = (
            db.query(IrrigationRun)
            .filter(
                IrrigationRun.farm_id == farm.id,
                IrrigationRun.status.in_(["REQUESTED", "QUEUED", "OPENING_VALVE", "IRRIGATING", "STOPPING_PUMP", "CLOSING_VALVE"]),
            )
            .order_by(IrrigationRun.created_at.asc())
            .all()
        )
        recent_alerts = (
            db.query(Alert)
            .filter(Alert.farm_id == farm.id)
            .order_by(Alert.created_at.desc())
            .limit(10)
            .all()
        )
        return {
            "type": "FARM_STATE",
            "clock": self.get_clock(farm.id),
            "farm": {
                "id": farm.id,
                "name": farm.name,
                "location": farm.location,
                "operating_mode": farm.operating_mode,
                "reservoir_capacity_m3": float(farm.reservoir_capacity_m3),
                "reservoir_volume_m3": round(float(farm.reservoir_volume_m3), 2),
                "current_flow_m3h": current_flow,
                "pump_capacity_m3h": float(farm.pump_capacity_m3h),
                "leakage_m3h": float(farm.leakage_m3h),
                "pump_on": farm.pump_on,
                "radio_connected": farm.radio_connected,
                "filter_fault": farm.filter_fault,
                "pump_fault": farm.pump_fault,
                "safety_locked": farm.safety_locked,
                "safety_lock_reason": farm.safety_lock_reason,
            },
            "sectors": [
                {
                    "id": s.id,
                    "code": s.code,
                    "name": s.name,
                    "crop": s.crop,
                    "area_ha": float(s.area_ha),
                    "nominal_flow_m3h": float(s.nominal_flow_m3h),
                    "irrigation_mode": s.irrigation_mode,
                    "authorized_manual_duration_min": s.authorized_manual_duration_min,
                    "soil_humidity_pct": float(s.soil_humidity_pct),
                    "battery_pct": s.battery_pct,
                    "valve_open": s.valve_open,
                    "valve_stuck": s.valve_stuck,
                    "radio_online": s.radio_online,
                    "status": s.status,
                }
                for s in sectors
            ],
            "pending_requests": [{"id": r.id, "sector_id": r.sector_id, "sector_code": next((s.code for s in sectors if s.id == r.sector_id), "?"), "sector_name": next((s.name for s in sectors if s.id == r.sector_id), "?"), "requested_by": (db.query(User).filter(User.id == r.initiated_by).first().name if r.initiated_by else "Technicien"), "planned_duration_min": r.planned_duration_min, "created_at": r.created_at.isoformat()} for r in active_runs if r.status == "REQUESTED"], "queue": [
                {
                    "id": r.id,
                    "sector_id": r.sector_id,
                    "mode": r.mode,
                    "status": r.status,
                    "planned_duration_min": r.planned_duration_min,
                    "actual_duration_min": float(r.actual_duration_min or 0),
                    "estimated_volume_m3": float(r.estimated_volume_m3 or 0),
                }
                for r in active_runs
            ],
            "alerts": [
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
            ],
        }


simulator = IrrigationSimulator()


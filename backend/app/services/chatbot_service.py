import json
import urllib.request
from sqlalchemy.orm import Session
from app.config import settings
from app.models.models import Alert, Farm, FarmMember, IrrigationRun, Schedule, Sector, User
from app.security.permissions import get_sector_permission

CONTROL_KEYWORDS = [
    "ch3el", "cha3el", "شعل", "bda", "بدا", "allume", "demarre", "démarre", "start",
    "tfi", "طفي", "7bes", "حبس", "arrete", "arrête", "stop", "urgence", "reset", "verrou",
    "modifie", "change mode", "beddel", "بدل"
]


def is_control_request(message: str) -> bool:
    low = message.lower()
    # Autoriser les questions de permission ("wach n9der nch3el...", "puis-je...")
    if any(q in low for q in ["wach", "واش", "puis-je", "est-ce que", "peux-tu me dire", "autoris"]):
        return False
    return any(kw in low for kw in CONTROL_KEYWORDS)


def build_authorized_context(db: Session, user: User, farm: Farm, member: FarmMember | None) -> dict:
    sectors = db.query(Sector).filter(Sector.farm_id == farm.id).order_by(Sector.code.asc()).all()
    schedules = {s.sector_id: s for s in db.query(Schedule).filter(Schedule.farm_id == farm.id).all()}

    authorized_sectors = []
    for s in sectors:
        if user.role == "ADMIN":
            can_view, can_start, can_stop = True, True, True
        else:
            perm = get_sector_permission(db, member, s)
            can_view = bool(perm and perm.can_view)
            can_start = bool(perm and perm.can_start_manual)
            can_stop = bool(perm and perm.can_stop)

        if not can_view and not can_start:
            authorized_sectors.append({
                "code": s.code,
                "name": s.name,
                "authorized": False,
            })
            continue

        sch = schedules.get(s.id)
        authorized_sectors.append({
            "code": s.code,
            "name": s.name,
            "authorized": True,
            "crop": s.crop,
            "area_ha": float(s.area_ha),
            "mode": s.irrigation_mode,
            "manual_duration_min": s.authorized_manual_duration_min,
            "soil_humidity_pct": float(s.soil_humidity_pct),
            "battery_pct": s.battery_pct,
            "valve_open": s.valve_open,
            "radio_online": s.radio_online,
            "status": s.status,
            "can_start_manual": can_start,
            "can_stop": can_stop,
            "schedule": {
                "start_time": sch.start_time.strftime("%H:%M"),
                "duration_min": sch.duration_min,
                "enabled": sch.enabled,
                "synced": sch.synced,
            } if sch else None,
        })

    runs = (
        db.query(IrrigationRun)
        .filter(IrrigationRun.farm_id == farm.id)
        .order_by(IrrigationRun.created_at.desc())
        .limit(10)
        .all()
    )
    total_water = round(sum(float(r.estimated_volume_m3 or 0) for r in runs), 2)
    total_energy = round(sum(float(r.estimated_energy_kwh or 0) for r in runs), 2)

    alerts = (
        db.query(Alert)
        .filter(Alert.farm_id == farm.id, Alert.status != "RESOLVED")
        .order_by(Alert.created_at.desc())
        .limit(5)
        .all()
    )

    tank_vol = round(float(farm.reservoir_volume_m3), 1)
    tank_cap = round(float(farm.reservoir_capacity_m3), 1)
    tank_pct = round((tank_vol / tank_cap) * 100) if tank_cap > 0 else 0

    return {
        "user": {"name": user.name, "role": user.role},
        "farm": {
            "name": farm.name,
            "reservoir_volume_m3": tank_vol,
            "reservoir_capacity_m3": tank_cap,
            "reservoir_pct": tank_pct,
            "pump_on": farm.pump_on,
            "current_pressure_bar": float(farm.current_pressure_bar),
            "radio_connected": farm.radio_connected,
            "safety_locked": farm.safety_locked,
            "safety_lock_reason": farm.safety_lock_reason,
        },
        "sectors": authorized_sectors,
        "consumption_recent_10_runs": {
            "estimated_water_m3": total_water,
            "estimated_energy_kwh": total_energy,
        },
        "active_alerts": [{"type": a.alert_type, "severity": a.severity, "message": a.message} for a in alerts],
    }


def deterministic_reply(message: str, ctx: dict) -> str:
    low = message.lower()
    farm = ctx["farm"]

    # 1. Bassin / eau
    if any(k in low for k in ["bassin", "lma", "الما", "réservoir", "reservoir", "niveau", "ch7al b9a", "شحال بقى"]):
        return (
            f"Daba kayn {farm['reservoir_volume_m3']} m³ dyal lma f bassin "
            f"(ya3ni {farm['reservoir_pct']}% mn sa3a dyalo {farm['reservoir_capacity_m3']} m³)."
        )

    # 2. Pompe
    if any(k in low for k in ["pompe", "pm", "بومبة", "pression", "ضغط"]):
        etat = "khddama (ON)" if farm["pump_on"] else "wa9fa (OFF)"
        return f"Pompe principale PM daba {etat}. Pression actuelle : {farm['current_pressure_bar']} bar."

    # 3. Verification permission sur EV1/EV2/EV3
    for code in ["ev1", "ev2", "ev3"]:
        if code in low:
            sec = next((s for s in ctx["sectors"] if s["code"].lower() == code), None)
            if not sec or not sec.get("authorized"):
                return f"Ma 3ndekch l-idn (permission) bach t-chof wla t-t7ekkem f {code.upper()}. Tawasel m3a l-administrateur."
            if farm["safety_locked"]:
                return f"La, ma t9derch t-ch3el {sec['code']} daba 7it l-installation m-blockya : {farm['safety_lock_reason']}."
            if sec["mode"] != "MANUAL":
                return f"{sec['code']} ({sec['name']}) rah f mode AUTOMATIQUE. Ma ymkench t-ch3lo b-yeddek, ghir l-admin li y9der ybeddel l-mode."
            if not sec["can_start_manual"]:
                return f"Ma 3ndekch permission bach t-bda irrigation manuelle f {sec['code']}."
            return (
                f"Iyyeh, t9der t-ch3el {sec['code']} ({sec['name']} - {sec['crop']}) mn saf7at Irrigation. "
                f"Mode: Manuel, durée autorisée: {sec['manual_duration_min']} min, humidité (info): {sec['soil_humidity_pct']}%."
            )

    # 4. Alertes
    if any(k in low for k in ["alerte", "panne", "مشكل", "défaut", "defaut", "sécurité", "securite"]):
        if not ctx["active_alerts"]:
            return "Ma kayna 7ta chi alerte technique active daba. Kolchi bikhir."
        lines = [f"- {a['type']} ({a['severity']}) : {a['message']}" for a in ctx["active_alerts"]]
        return "Alertes techniques actives :\n" + "\n".join(lines)

    # 5. Consommation
    if any(k in low for k in ["consommation", "energie", "énergie", "kwh", "istihlak", "استهلاك"]):
        c = ctx["consumption_recent_10_runs"]
        return (
            f"F les 10 derniers cycles (valeurs estimées) : "
            f"{c['estimated_water_m3']} m³ dyal lma w {c['estimated_energy_kwh']} kWh dyal l-énergie."
        )

    # 6. Resume par defaut
    return (
        f"Salam {ctx['user']['name']} ! Ana Mosa3id AquaSouss (mode démonstration). "
        f"Bassin: {farm['reservoir_volume_m3']}/{farm['reservoir_capacity_m3']} m³ ({farm['reservoir_pct']}%), "
        f"Pompe PM: {'ON' if farm['pump_on'] else 'OFF'}. "
        f"Swelni 3la l-bassin, l-pompe, EV1/EV2/EV3, l-alertes wla l-consommation."
    )


def ask_gemini(message: str, ctx: dict) -> str | None:
    if not settings.GEMINI_API_KEY:
        return None

    system_prompt = (
        "Tu es Mosa3id AquaSouss (مساعد أكواسوس), un assistant agricole en LECTURE SEULE. "
        "Réponds dans la même langue que l'utilisateur (Darija marocaine en latin, Darija en arabe, ou Français). "
        "Utilise UNIQUEMENT les données JSON fournies ci-dessous. N'invente jamais de mesure. "
        "Tu ne peux jamais démarrer/arrêter la pompe, modifier les programmes ou les permissions. "
        "Ne donne pas de recommandations agronomiques automatiques : reste factuel sur l'état du système.\n"
        f"DONNÉES AUTORISÉES:\n{json.dumps(ctx, ensure_ascii=False)}"
    )

    url = (
        "https://generativelanguage.googleapis.com/v1beta/models/"
        f"gemini-2.5-flash:generateContent?key={settings.GEMINI_API_KEY}"
    )
    body = json.dumps({
        "contents": [{"parts": [{"text": f"{system_prompt}\n\nQuestion utilisateur: {message}"}]}]
    }).encode("utf-8")

    req = urllib.request.Request(url, data=body, headers={"Content-Type": "application/json"}, method="POST")
    try:
        with urllib.request.urlopen(req, timeout=12) as resp:
            data = json.loads(resp.read().decode("utf-8"))
            return data["candidates"][0]["content"]["parts"][0]["text"]
    except Exception:
        return None


def generate_chatbot_response(db: Session, user: User, farm: Farm, member: FarmMember | None, message: str) -> dict:
    if is_control_request(message):
        return {
            "reply": (
                "Smah lia, ana Mosa3id AquaSouss f mode lecture seule : ma n9derch n-ch3el wla n-tfi "
                "l-pompe wla les vannes. Sir l-saf7at « Irrigation » bach t-t7ekkem f l-équipements."
            ),
            "mode": "READ_ONLY_GUARD",
        }

    ctx = build_authorized_context(db, user, farm, member)
    ai_reply = ask_gemini(message, ctx)
    if ai_reply:
        return {"reply": ai_reply, "mode": "GEMINI_API"}

    return {"reply": deterministic_reply(message, ctx), "mode": "DEMO_LOCAL"}

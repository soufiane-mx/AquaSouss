import json
import uuid
from abc import ABC, abstractmethod
from datetime import datetime


class BaseIoTAdapter(ABC):
    @abstractmethod
    def send_start_command(self, farm_id: str, sector_code: str, duration_min: int) -> dict:
        pass

    @abstractmethod
    def send_stop_command(self, farm_id: str, sector_code: str) -> dict:
        pass

    @abstractmethod
    def send_schedule(self, farm_id: str, sector_code: str, schedule_payload: dict) -> dict:
        pass

    @abstractmethod
    def send_clock_sync(self, farm_id: str, day_index: int, hour: int, minute: int) -> dict:
        pass


class SimulationAdapter(BaseIoTAdapter):
    """Utilise le moteur de simulation backend (APP_ENV=SIMULATION)."""

    def send_start_command(self, farm_id: str, sector_code: str, duration_min: int) -> dict:
        return {"command_id": f"sim_{uuid.uuid4().hex[:10]}", "status": "SENT", "adapter": "SIMULATION"}

    def send_stop_command(self, farm_id: str, sector_code: str) -> dict:
        return {"command_id": f"sim_{uuid.uuid4().hex[:10]}", "status": "CONFIRMED", "adapter": "SIMULATION"}

    def send_schedule(self, farm_id: str, sector_code: str, schedule_payload: dict) -> dict:
        return {"command_id": f"sim_{uuid.uuid4().hex[:10]}", "status": "CONFIRMED", "adapter": "SIMULATION"}

    def send_clock_sync(self, farm_id: str, day_index: int, hour: int, minute: int) -> dict:
        return {"command_id": f"sim_{uuid.uuid4().hex[:10]}", "status": "CONFIRMED", "adapter": "SIMULATION"}


class MQTTAdapter(BaseIoTAdapter):
    """
    Adaptateur MQTT pour le mode IOT (Mosquitto + ESP32).
    Topics isoles par exploitation : aquasouss/{farm_id}/cmd/{action}
    """

    def __init__(self, broker_host: str = "localhost", broker_port: int = 1883):
        self.broker_host = broker_host
        self.broker_port = broker_port
        self._client = None

    def _publish(self, topic: str, payload: dict) -> dict:
        cmd_id = f"cmd_{uuid.uuid4().hex[:12]}"
        envelope = {
            "command_id": cmd_id,
            "timestamp_utc": datetime.utcnow().isoformat(),
            "payload": payload,
        }
        try:
            import paho.mqtt.client as mqtt
            if self._client is None:
                self._client = mqtt.Client()
                self._client.connect(self.broker_host, self.broker_port, 60)
            self._client.publish(topic, json.dumps(envelope), qos=1)
            return {"command_id": cmd_id, "topic": topic, "status": "SENT", "adapter": "MQTT"}
        except Exception as exc:
            return {"command_id": cmd_id, "topic": topic, "status": "OFFLINE", "error": str(exc), "adapter": "MQTT"}

    def send_start_command(self, farm_id: str, sector_code: str, duration_min: int) -> dict:
        return self._publish(
            f"aquasouss/{farm_id}/cmd/start",
            {"sector": sector_code, "duration_min": duration_min},
        )

    def send_stop_command(self, farm_id: str, sector_code: str) -> dict:
        return self._publish(f"aquasouss/{farm_id}/cmd/stop", {"sector": sector_code})

    def send_schedule(self, farm_id: str, sector_code: str, schedule_payload: dict) -> dict:
        return self._publish(
            f"aquasouss/{farm_id}/cmd/schedule",
            {"sector": sector_code, **schedule_payload},
        )

    def send_clock_sync(self, farm_id: str, day_index: int, hour: int, minute: int) -> dict:
        return self._publish(
            f"aquasouss/{farm_id}/cmd/clock",
            {"day_index": day_index, "hour": hour, "minute": minute},
        )

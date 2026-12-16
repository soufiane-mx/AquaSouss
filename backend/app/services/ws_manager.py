from typing import Dict, Set
from fastapi import WebSocket


class ConnectionManager:
    def __init__(self):
        self.active_connections: Dict[str, Set[WebSocket]] = {}

    async def connect(self, farm_id: str, websocket: WebSocket):
        await websocket.accept()
        self.active_connections.setdefault(farm_id, set()).add(websocket)

    def disconnect(self, farm_id: str, websocket: WebSocket):
        if farm_id in self.active_connections:
            self.active_connections[farm_id].discard(websocket)

    async def broadcast_farm(self, farm_id: str, message: dict):
        connections = list(self.active_connections.get(farm_id, set()))
        for ws in connections:
            try:
                await ws.send_json(message)
            except Exception:
                self.disconnect(farm_id, ws)


ws_manager = ConnectionManager()

from contextlib import asynccontextmanager
from fastapi import FastAPI, Query, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from jose import JWTError, jwt
from app.config import settings
from app.database import SessionLocal
from app.models.models import User
from app.routers import auth, chatbot, farms, irrigation, team
from app.security.permissions import get_authorized_farm
from app.services.irrigation_engine import simulator
from app.services.ws_manager import ws_manager


@asynccontextmanager
async def lifespan(app: FastAPI):
    if settings.APP_ENV == "SIMULATION":
        simulator.start()
    yield
    await simulator.stop()


app = FastAPI(title="AquaSouss API", version="0.4.0", lifespan=lifespan)

origins = [o.strip() for o in settings.CORS_ORIGINS.split(",") if o.strip()]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(farms.router)
app.include_router(irrigation.router)
app.include_router(team.router)
app.include_router(chatbot.router)


@app.get("/api/health")
def health():
    return {"status": "ok", "env": settings.APP_ENV}


@app.websocket("/ws/farm/{farm_id}")
async def farm_websocket(websocket: WebSocket, farm_id: str, token: str = Query(...)):
    db = SessionLocal()
    try:
        payload = jwt.decode(token, settings.JWT_SECRET_KEY, algorithms=[settings.JWT_ALGORITHM])
        user = db.query(User).filter(User.id == payload.get("sub"), User.status == "ACTIVE").first()
        if not user:
            await websocket.close(code=1008)
            return
        farm, _ = get_authorized_farm(db, user, farm_id)
        await ws_manager.connect(farm.id, websocket)
        await websocket.send_json(simulator.build_farm_snapshot(db, farm))
    except (JWTError, Exception):
        await websocket.close(code=1008)
        db.close()
        return
    finally:
        db.close()

    try:
        while True:
            await websocket.receive_text()
    except WebSocketDisconnect:
        ws_manager.disconnect(farm_id, websocket)

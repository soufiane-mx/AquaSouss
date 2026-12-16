from fastapi import APIRouter, Depends
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.models import User
from app.security.auth import get_current_user
from app.security.permissions import get_authorized_farm
from app.services.chatbot_service import generate_chatbot_response

router = APIRouter(prefix="/api/chatbot", tags=["Mosa3id AquaSouss"])


class ChatMessageRequest(BaseModel):
    message: str = Field(min_length=1, max_length=500)


@router.post("/message")
def send_message(
    payload: ChatMessageRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    farm, member = get_authorized_farm(db, current_user)
    return generate_chatbot_response(db, current_user, farm, member, payload.message.strip())

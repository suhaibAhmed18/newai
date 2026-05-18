from datetime import datetime
from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel
from sqlmodel import Session, select

from arekos.storage.db import get_session
from arekos.storage.models import Conversation, Message

router = APIRouter(prefix="/conversations", tags=["conversations"])


class ConversationCreate(BaseModel):
    title: str


class ConversationOut(BaseModel):
    id: str
    title: str
    pinned: bool
    created_at: datetime
    updated_at: datetime


class MessageOut(BaseModel):
    id: str
    conversation_id: str
    role: str
    content: str
    created_at: datetime


def session_dep():
    with get_session() as s:
        yield s


SessionDep = Annotated[Session, Depends(session_dep)]


@router.get("", response_model=list[ConversationOut])
def list_conversations(s: SessionDep) -> list[Conversation]:
    return s.exec(select(Conversation).order_by(Conversation.updated_at.desc())).all()


@router.post("", response_model=ConversationOut, status_code=status.HTTP_201_CREATED)
def create_conversation(payload: ConversationCreate, s: SessionDep) -> Conversation:
    c = Conversation(title=payload.title)
    s.add(c)
    s.commit()
    s.refresh(c)
    return c


@router.get("/{conv_id}/messages", response_model=list[MessageOut])
def list_messages(conv_id: str, s: SessionDep) -> list[Message]:
    conv = s.get(Conversation, conv_id)
    if conv is None:
        raise HTTPException(status_code=404, detail="conversation not found")
    return s.exec(
        select(Message).where(Message.conversation_id == conv_id).order_by(Message.created_at.asc())
    ).all()

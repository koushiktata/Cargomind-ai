import asyncio
import logging
from typing import Optional

import anthropic
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field

from core.security import require_user
from models.user import User
from services import investigator

logger = logging.getLogger(__name__)
router = APIRouter()

# Which user started each conversation. Held in memory: after a restart, chats start fresh
_owners: dict[str, int] = {}


class ChatRequest(BaseModel):
    message: str = Field(min_length=1, max_length=2000)
    session_id: Optional[str] = Field(default=None, pattern=r"^sesn_[A-Za-z0-9]+$")


class ChatResponse(BaseModel):
    reply: str
    session_id: str


@router.post("/chat", response_model=ChatResponse)
async def chat(request: ChatRequest, user: User = Depends(require_user)):
    # Never continue someone else's conversation
    own = request.session_id if _owners.get(request.session_id) == user.id else None
    try:
        reply, session_id = await investigator.ask(request.message, own)
    except investigator.AgentNotConfigured as e:
        raise HTTPException(status_code=503, detail=str(e))
    except asyncio.TimeoutError:
        raise HTTPException(status_code=504, detail="The agent took too long. Try again.")
    except (anthropic.AuthenticationError, anthropic.CredentialsError, TypeError) as e:
        # The SDK raises TypeError when it finds no credentials at all
        logger.warning("Agent credentials problem: %s", e)
        raise HTTPException(status_code=503, detail="The backend has no valid Claude API credentials.")
    except anthropic.APIError as e:
        logger.warning("Agent request failed: %s", e)
        raise HTTPException(status_code=502, detail="The AI service returned an error. Try again.")
    _owners[session_id] = user.id
    return ChatResponse(reply=reply, session_id=session_id)

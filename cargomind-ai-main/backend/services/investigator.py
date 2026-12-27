"""Runs one chat turn with the CargoMind investigator, a Claude Managed Agent."""
import asyncio
import os

from anthropic import APIError, AsyncAnthropic

from services.agent_tools import TOOLS

TURN_TIMEOUT_SECONDS = 90


class AgentNotConfigured(RuntimeError):
    pass


def _config():
    agent_id = os.getenv("CARGOMIND_AGENT_ID")
    environment_id = os.getenv("CARGOMIND_ENVIRONMENT_ID")
    if not agent_id or not environment_id:
        raise AgentNotConfigured("The AI agent is not set up. Run setup_agent.py on the backend.")
    return agent_id, environment_id


async def _read_reply(sessions, session_id: str, message: str) -> str:
    """Sends the message and collects the agent's answer, reconnecting if the stream drops."""
    seen = {e.id async for e in sessions.events.list(session_id)}
    parts, sent = [], False
    while True:
        try:
            # Open the stream before sending, so no event is missed
            async with await sessions.events.stream(session_id) as stream:
                if not sent:
                    await sessions.events.send(
                        session_id,
                        events=[{"type": "user.message", "content": [{"type": "text", "text": message}]}],
                    )
                    sent = True

                async def events():
                    async for past in sessions.events.list(session_id):
                        if past.processed_at:
                            yield past
                    async for live in stream:
                        yield live

                async for event in events():
                    if event.id in seen:
                        continue
                    seen.add(event.id)
                    if event.type == "agent.message":
                        parts.extend(b.text for b in event.content if b.type == "text")
                    elif event.type == "session.status_terminated" or (
                        event.type == "session.status_idle" and event.stop_reason.type != "requires_action"
                    ):
                        return "\n\n".join(parts) or "The agent could not answer that."
        except APIError as error:
            if not sent or getattr(error, "status_code", None) in (400, 401, 403, 404):
                raise
        await asyncio.sleep(1)


async def ask(message: str, session_id: str | None = None):
    """Returns (reply, session_id). Pass the session_id back to continue a conversation."""
    agent_id, environment_id = _config()
    async with AsyncAnthropic() as client:
        sessions = client.beta.sessions
        if not session_id:
            session = await sessions.create(
                agent=agent_id,
                environment_id=environment_id,
                async_tools={"type": "enabled"},
            )
            session_id = session.id

        # The runner executes the agent's tool calls while we read its answer
        runner = sessions.events.tool_runner(session_id, tools=TOOLS, max_idle=None)
        running = asyncio.create_task(runner.until_done())
        try:
            reply = await asyncio.wait_for(_read_reply(sessions, session_id, message), TURN_TIMEOUT_SECONDS)
        finally:
            running.cancel()
    return reply, session_id

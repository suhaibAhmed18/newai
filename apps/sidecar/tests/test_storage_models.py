from datetime import datetime

from arekos.storage.models import Conversation, Message


def test_conversation_has_required_fields():
    c = Conversation(title="Hello")
    assert c.title == "Hello"
    assert c.pinned is False
    assert c.id  # uuid str
    assert isinstance(c.created_at, datetime)


def test_message_has_required_fields():
    c = Conversation(title="Hello")
    m = Message(conversation_id=c.id, role="user", content="hi")
    assert m.role == "user"
    assert m.content == "hi"
    assert m.tool_calls is None
    assert m.tool_results is None

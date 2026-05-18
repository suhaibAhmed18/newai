from sqlmodel import Session, select

from arekos.storage.db import create_engine_for_path, init_db
from arekos.storage.models import Conversation, Message


def test_init_db_and_round_trip(tmp_path):
    engine = create_engine_for_path(tmp_path / "test.db")
    init_db(engine)

    with Session(engine) as s:
        c = Conversation(title="First chat")
        s.add(c)
        s.commit()
        s.refresh(c)
        m = Message(conversation_id=c.id, role="user", content="hello")
        s.add(m)
        s.commit()

    with Session(engine) as s:
        convs = s.exec(select(Conversation)).all()
        msgs = s.exec(select(Message)).all()
        assert len(convs) == 1
        assert convs[0].title == "First chat"
        assert len(msgs) == 1
        assert msgs[0].content == "hello"

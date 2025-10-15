from sqlalchemy.ext.asyncio import AsyncSession, create_async_engine
from sqlalchemy.orm import sessionmaker

from backend.application.contracts.session import Session
from backend.settings import main as settings


class SQLAlchemySession(Session):
    engine = create_async_engine(
        settings.DATABASE_URL,
        echo=settings.DATABASE_ECHO,
    )

    AsyncSessionLocal = sessionmaker(
        bind=engine,
        class_=AsyncSession,
        expire_on_commit=False,
    )

    @staticmethod
    async def get_db() -> AsyncSession:
        async with SQLAlchemySession.AsyncSessionLocal() as session:
            yield session

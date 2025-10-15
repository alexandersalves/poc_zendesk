from backend.infra.models import Base, Category, Department
from sqlalchemy.orm import Session
from sqlalchemy.future import select


class BaseRepository:
    model: Base = None

    def __init__(self, session: Session) -> None:
        self.session = session

    async def create(self, **kwargs) -> Base:
        obj = self.model(**kwargs)
        return await self.add(obj)

    async def add(self, obj: Base) -> Base:
        self.session.add(obj)
        await self.session.commit()
        await self.session.refresh(obj)
        return obj

    async def list(self) -> list[Base]:
        result = await self.session.execute(
            select(self.model)
        )
        return result.scalars().all()

    async def get(self, id: int) -> Base:
        result = await self.session.execute(
            select(self.model).where(self.model.id == id)
        )
        return result.scalar_one_or_none()

    async def delete(self, id: int) -> Base:
        obj = await self.get(id)
        if obj:
            self.session.delete(obj)
            await self.session.commit()
        return obj


class DepartmentRepository(BaseRepository):
    model = Department


class CategoryRepository(BaseRepository):
    model = Category

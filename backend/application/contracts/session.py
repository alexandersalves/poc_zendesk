from abc import ABC, abstractmethod


class Session(ABC):
    @staticmethod
    @abstractmethod
    async def get_db() -> ...: ...

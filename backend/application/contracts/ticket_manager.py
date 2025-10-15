from abc import ABC, abstractmethod
from enum import Enum
from typing import BinaryIO, Optional


class TicketManager(ABC):
    class Priority(Enum):
        URGENT = 'urgent'
        HIGH = 'high'
        NORMAL = 'normal'
        LOW = 'low'

    @abstractmethod
    def create_ticket(
        self,
        subject: str,
        description: str,  # NOTE: required
        priority: Priority = Priority.LOW,

        requester: Optional[str] = None,
        required_approvals: Optional[int] = 0,

        email_ccs: Optional[list[str]] = None,
        collaborators: Optional[list[str]] = None,
        attachments: Optional[list[tuple[str, BinaryIO]]] = None,
        parent: Optional[int] = None,
    ) -> dict:
        ...

    @abstractmethod
    def close_ticket(self, ticket_id: int, comment: str = None) -> dict:
        ...

    @abstractmethod
    def comment_on_ticket(
        self,
        ticket_id: int,
        comment: str,
        is_public: bool = False,
    ) -> dict:
        ...

    @abstractmethod
    def assign_ticket(
        self,
        ticket_id: int,
        assignee_email: Optional[str] = None,
        group_id: Optional[int] = None,
    ) -> dict:
        ...

    @abstractmethod
    def list_tickets(self, page: int = 1) -> dict:
        ...

    @abstractmethod
    def get_ticket(self, ticket_id: int) -> dict:
        ...

    @abstractmethod
    def ticket_history(self, ticket_id: int, page: int = 1) -> dict:
        ...

    @abstractmethod
    def list_groups(self, page: int = 1) -> dict:
        ...

    @abstractmethod
    def create_group(self, name: str) -> dict:
        ...

    @abstractmethod
    def list_ticket_fields(self, page: int = 1) -> dict:
        ...

    @abstractmethod
    def create_ticket_field(
        self,
        name: str,
        type: Optional[str] = None,
    ) -> dict:
        ...

    @abstractmethod
    def approve_ticket(self, ticket_id: int) -> dict:
        ...

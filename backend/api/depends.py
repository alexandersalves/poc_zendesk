import os

from fastapi import (
    Depends,
)

from backend.application.contracts.ticket_manager import TicketManager
from backend.application.contracts.session import Session
from backend.infra.ticket_manager import ZendeskTicketManager
from backend.infra.repositories import (
    CategoryRepository,
    DepartmentRepository,
)
from backend.infra.session import SQLAlchemySession


def get_ticket_manager() -> TicketManager:
    return ZendeskTicketManager(os.environ.get('ZENDESK_SUBDOMAIN'))


def get_department_repo(session: Session = Depends(SQLAlchemySession.get_db)):
    return DepartmentRepository(session)


def get_category_repo(session: Session = Depends(SQLAlchemySession.get_db)):
    return CategoryRepository(session)

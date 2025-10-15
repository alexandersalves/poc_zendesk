from datetime import datetime
from enum import Enum
from typing import Optional

from fastapi import Form
from pydantic import BaseModel


class Priority(str, Enum):
    URGENT = 'urgent'
    HIGH = 'high'
    NORMAL = 'normal'
    LOW = 'low'


class TicketFieldType(str, Enum):
    TEXT = 'text'
    TEXTAREA = 'textarea'
    CHECKBOX = 'checkbox'
    DATE = 'date'
    INTEGER = 'integer'
    DECIMAL = 'decimal'
    REGEXP = 'regexp'
    PARTIALCREDITCARD = 'partialcreditcard'
    MULTISELECT = 'multiselect'
    TAGGER = 'tagger'
    LOOKUP = 'lookup'


class Ticket(BaseModel):
    id: int
    created_at: datetime
    updated_at: datetime
    subject: str
    description: str
    priority: Priority
    status: str
    recipient: Optional[str]
    tags: list[str]


class CreateTicketOut(BaseModel):
    ticket: Ticket


class CreateTicketIn(BaseModel):
    subject: str
    description: str
    priority: Priority
    email_ccs: Optional[list[str]] = None
    collaborators: Optional[list[str]] = None
    requester: Optional[str] = None # TODO: Remove and use from jwt
    required_approvals: Optional[int] = 1

    @classmethod
    def as_form(
        cls,
        subject: str = Form(...),
        description: str = Form(...),
        priority: Priority = Form(...),
        email_ccs: Optional[list[str]] = Form(None),
        collaborators: Optional[list[str]] = Form(None),
        requester: Optional[str] = Form(None),
        required_approvals: Optional[int] = Form(1),
    ):
        return cls(
            subject=subject,
            description=description,
            priority=priority,
            email_ccs=email_ccs,
            collaborators=collaborators,
            requester=requester,
            required_approvals=required_approvals,
        )


class ListTicketsOut(BaseModel):
    tickets: list[Ticket]
    count: int


class DepartmentIn(BaseModel):
    name: str


class CloseTicketIn(BaseModel):
    comment: Optional[str] = None


class CloseTicketOut(BaseModel):
    ticket: Ticket


class CommentTicketIn(BaseModel):
    comment: str
    is_public: Optional[bool] = False


class CommentTicketOut(BaseModel):
    ticket: Ticket


class AssignTicketIn(BaseModel):
    assignee_email: Optional[str] = None
    group_id: Optional[int] = None


class AssignTicketOut(BaseModel):
    ticket: Ticket


class Group(BaseModel):
    id: Optional[int]
    url: str
    created_at: datetime
    updated_at: datetime
    is_public: bool
    name: str
    description: str
    default: bool
    deleted: bool


class ListGroupsOut(BaseModel):
    groups: list[Group]
    count: int


class CreateGroupIn(BaseModel):
    name: str


class CreateGroupOut(BaseModel):
    group: Group


class TicketFields(BaseModel):
    # url: str
    id: Optional[int]
    type: Optional[str]
    title: Optional[str]
    # raw_title: str
    description: Optional[str]
    # raw_description: str
    # position: int
    active: Optional[bool]
    required: Optional[bool]
    # collapsed_for_agents: bool
    # regexp_for_validation: None
    # title_in_portal: str
    # raw_title_in_portal: str
    # visible_in_portal: bool
    # editable_in_portal: bool
    # required_in_portal: bool
    # agent_can_edit: bool
    # tag: None
    created_at: datetime
    updated_at: datetime
    # removable: bool
    # key: None
    # agent_description: None


class ListTicketFieldsOut(BaseModel):
    ticket_fields: list[TicketFields]
    count: int


class CreateTicketFieldIn(BaseModel):
    name: str
    type: Optional[TicketFieldType] = None


class CreateTicketFieldOut(BaseModel):
    ticket_field: TicketFields

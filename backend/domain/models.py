from dataclasses import dataclass
from typing import Optional

from backend.domain.value_objects import Priority


@dataclass
class Department:
    id: Optional[int]
    name: str

@dataclass
class Category:
    id: Optional[int]
    name: str
    department: Department

@dataclass
class Assignee:
    id: Optional[int]
    name: str
    email: str
    department: Department
    category: Category

@dataclass
class Requester:
    id: Optional[int]
    name: str
    email: str
    department: Department
    category: Category

@dataclass
class Ticket:
    id: Optional[int]
    # subject: str
    description: str
    priority: Priority
    department: Department
    category: Category
    assignee: Assignee # internal
    requester: Requester # external
    # followers: list # internal
    # email_ccs: list # external
    attachments: Optional[list[str]] = None
    # internal_note: Optional[str] = None
    required_approvals: Optional[int] = 0

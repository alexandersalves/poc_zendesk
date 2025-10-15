from typing import Optional

from fastapi import (
    APIRouter,
    Depends,
    UploadFile,
)

from backend.api.depends import (
    get_ticket_manager,
)
from backend.api.schemas import (
    AssignTicketIn,
    AssignTicketOut,
    CloseTicketIn,
    CloseTicketOut,
    CommentTicketIn,
    CommentTicketOut,
    CreateGroupIn,
    CreateGroupOut,
    CreateTicketIn,
    CreateTicketOut,
    CreateTicketFieldIn,
    CreateTicketFieldOut,
    ListGroupsOut,
    ListTicketsOut,
    ListTicketFieldsOut,
)
from backend.api.utils import handle_error
from backend.application.contracts.ticket_manager import TicketManager


router = APIRouter()


@router.get('/')
async def home() -> dict:
    try:
        return {'status': True}

    except (Exception) as error:
        raise handle_error(error)


@router.get('/tickets')
async def list_tickets(
    page: int = 1,
    ticket_manager: TicketManager = Depends(get_ticket_manager),
) -> ListTicketsOut:
    try:
        return ticket_manager.list_tickets(page)

    except (Exception) as error:
        raise handle_error(error)


@router.post('/tickets')
async def create_ticket(
    data: CreateTicketIn = Depends(CreateTicketIn.as_form),
    files: Optional[list[UploadFile]] = None,
    ticket_manager: TicketManager = Depends(get_ticket_manager),
) -> CreateTicketOut:
    try:
        # NOTE: A política da AVD não permite upload de arquivos .zip e .txt
        #       então envio arquivos sem extensão e adiciono somente no nome
        # print('--->', files[0].filename); return {}
        return ticket_manager.create_ticket(
            attachments=[
                (f'{file.filename}.txt', file.file)
                for file in files or []
            ],
            **data.model_dump(),
        )

    except (Exception) as error:
        raise handle_error(error)


@router.put('/tickets/{id}/approve')
async def approve_ticket(
    id: int,
    ticket_manager: TicketManager = Depends(get_ticket_manager),
):
    return ticket_manager.approve_ticket(id)


@router.get('/tickets/{id}/history')
async def ticket_history(
    id: int,
    page: int = 1,
    ticket_manager: TicketManager = Depends(get_ticket_manager),
):
    return ticket_manager.ticket_history(id, page)


@router.put('/tickets/{id}/close')
async def ticket_history(
    id: int,
    data: Optional[CloseTicketIn] = None,
    ticket_manager: TicketManager = Depends(get_ticket_manager),
) -> CloseTicketOut:
    return ticket_manager.close_ticket(id, getattr(data, 'comment', None))


@router.put('/tickets/{id}/comment')
async def comment_on_ticket(
    id: int,
    data: CommentTicketIn,
    ticket_manager: TicketManager = Depends(get_ticket_manager),
) -> CommentTicketOut:
    return ticket_manager.comment_on_ticket(id, data.comment, data.is_public)


@router.put('/tickets/{id}/assign')
async def assign_ticket(
    id: int,
    data: AssignTicketIn,
    ticket_manager: TicketManager = Depends(get_ticket_manager),
) -> AssignTicketOut:
    return ticket_manager.assign_ticket(id, data.assignee_email, data.group_id)


@router.get('/groups')
async def list_groups(
    page: int = 1,
    ticket_manager: TicketManager = Depends(get_ticket_manager),
) -> ListGroupsOut:
    try:
        return ticket_manager.list_groups(page)

    except (Exception) as error:
        raise handle_error(error)


@router.post('/groups')
async def create_group(
    data: CreateGroupIn,
    ticket_manager: TicketManager = Depends(get_ticket_manager),
) -> CreateGroupOut:
    try:
        return ticket_manager.create_group(data.name)

    except (Exception) as error:
        raise handle_error(error)


@router.get('/tickets/fields')
async def list_ticket_fields(
    page: int = 1,
    ticket_manager: TicketManager = Depends(get_ticket_manager),
) -> ListTicketFieldsOut:
    try:
        return ticket_manager.list_ticket_fields(page)

    except (Exception) as error:
        raise handle_error(error)


@router.post('/tickets/fields')
async def create_ticket_fields(
    data: CreateTicketFieldIn,
    ticket_manager: TicketManager = Depends(get_ticket_manager),
) -> CreateTicketFieldOut:
    try:
        return ticket_manager.create_ticket_field(data.name, data.type)

    except (Exception) as error:
        raise handle_error(error)


@router.get('/tickets/{ticket_id}')
async def get_ticket(
    ticket_id: int,
    ticket_manager: TicketManager = Depends(get_ticket_manager),
):
    return ticket_manager.get_ticket(ticket_id)

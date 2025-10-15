import logging
import os
from typing import BinaryIO, Optional

import requests

from backend.application.contracts.ticket_manager import TicketManager
# from backend.domain.models import Ticket


REQUIRED_APPROVALS_FIELD_ID = 45498543224083
APPROVAL_STATUS_FIELD_ID = 45498553040019
APPROVAL_COUNT_FIELD_ID = 45501405609107
logger = logging.getLogger(__name__)


class ZendeskTicketManager(TicketManager):
    PAGE_SIZE = 30

    def __init__(self, subdomain: str) -> None:
        self.base_url = f'https://{subdomain}.zendesk.com/api/v2'
        self.api_token = os.environ.get('ZENDESK_API_TOKEN')
        self.api_email = os.environ.get('ZENDESK_API_EMAIL')

    def _send_request(
        self,
        method: str,
        url: str,
        payload: dict = None,
        params: dict = None,
        is_async: bool = False,
        files: dict = None,
    ) -> requests.Response:
        response = requests.request(
            method,
            url,
            json=payload,
            params=dict(
                {'async': 'true'} if is_async else {},
                **params or {},
            ),
            verify=False,
            auth=(f'{self.api_email}/token', self.api_token),
            files=files,
        )
        try:
            response.raise_for_status()
        except Exception as error:
            logger.error(error)
        return response

    def create_ticket(
        self,
        subject: str,
        description: str,  # NOTE: required
        priority: TicketManager.Priority = TicketManager.Priority.LOW,

        requester: Optional[str] = None,
        required_approvals: Optional[int] = 0,

        email_ccs: Optional[list[str]] = None,
        collaborators: Optional[list[str]] = None,
        attachments: Optional[list[tuple[str, BinaryIO]]] = None,
        parent: Optional[int] = None,
    ) -> dict:
        def _format_email_list(emails: list[str]) -> list[dict]:
            return [{'user_email': email} for email in emails]

        upload_token = self.upload_files(attachments or [])
        payload = {
            'ticket': {
                # NOTE: item3 - cant be done with just zendesk (ticket category)
                'requester': {
                    'name': (requester or 'requester').split('@')[0],
                    'email': requester,
                },
                'subject': subject,
                'comment': {
                    'public': True,
                    # 'public': False, # NOTE: domain rule first comment is private
                    'body': description,
                    'uploads': [upload_token] if upload_token else [],
                },
                'priority': priority.value,
                # 'via_followup_source_id': parent,
                # NOTE: Email CCs will not be updated if an internal note is also added to the ticket in the same update.
                # https://developer.zendesk.com/documentation/ticketing/managing-tickets/creating-and-updating-tickets/#setting-email-ccs
                'email_ccs': _format_email_list(email_ccs or []),
                'followers': _format_email_list(collaborators or []),
                'tags': ['created-internally'],
                'custom_fields': [
                    {
                        'id': REQUIRED_APPROVALS_FIELD_ID,
                        'value': required_approvals,
                    },
                    {
                        'id': APPROVAL_COUNT_FIELD_ID,
                        'value': 0,
                    },
                    {
                        'id': APPROVAL_STATUS_FIELD_ID,
                        'value': 'pending' if required_approvals > 0 else 'approved',
                    },
                ],
            },
        }
        response = self._send_request(
            'post',
            f'{self.base_url}/tickets.json',
            payload,
        )
        return response.json()

    def close_ticket(self, ticket_id: int, comment: str = None) -> dict:
        payload = {
            'ticket': {
                'status': 'closed',
                'comment': comment or 'Chamado fechado.',
            },
        }
        response = self._send_request(
            'put',
            f'{self.base_url}/tickets/{ticket_id}.json',
            payload,
        )
        return response.json()

    def comment_on_ticket(
        self,
        ticket_id: int,
        comment: str,
        is_public: bool = False,
    ) -> dict:
        # NOTE: If status is closed the ticket cant be updated
        # NOTE: Private comment create only one comment event,
        #       public create also a notification event
        payload = {
            'ticket': {
                'comment': {
                    'body': comment,
                    'public': is_public,
                },
            },
        }
        response = self._send_request(
            'put',
            f'{self.base_url}/tickets/{ticket_id}.json',
            payload,
        )
        return response.json()

    def assign_ticket(
        self,
        ticket_id: int,
        assignee_email: Optional[str] = None,
        group_id: Optional[int] = None,
    ) -> dict:
        # NOTE: If status is closed the ticket cant be updated
        if not assignee_email and not group_id:
            raise Exception('at least one of assignee_email and group_id')

        payload = {'ticket': {}}

        if assignee_email:
            payload['ticket'].update({
                'assignee_email': assignee_email,
                'comment': {
                    'body': 'Transferido para outro atendente.',
                    'public': False,
                },
            })

        if group_id:
            payload['ticket'].update({
                'group_id': group_id,
                'comment': {
                    'body': 'Transferido para outro grupo.',
                    'public': False,
                },
            })

        if assignee_email and group_id:
            payload['ticket']['comment'].update({
                'body': 'Transferido para outro grupo e atendente.',
            })

        response = self._send_request(
            'put',
            f'{self.base_url}/tickets/{ticket_id}.json',
            payload,
        )
        return response.json()

    def upload_files(self, files: list[tuple[str, BinaryIO]]) -> str:
        def _upload(
            filename: str,
            file: BinaryIO,
            token: Optional[str] = None,
        ) -> dict:
            response = self._send_request(
                'post',
                f'{self.base_url}/uploads.json',
                files={'file': file.read()},
                params=dict(
                    filename=filename,
                    **{'token': token} if token else {},
                ),
            )
            try:
                return response.json()
            except requests.exceptions.JSONDecodeError as error:
                logger.error(f'{error} {response.text}')

        last_token = None
        for filename, file in files:
            single_upload = _upload(filename, file, token=last_token)
            last_token = single_upload.get('upload', {}).get('token')

        return last_token

    def list_tickets(self, page: int = 1) -> dict:
        response = self._send_request(
            'get',
            f'{self.base_url}/tickets.json',
            params={
                'per_page': self.PAGE_SIZE,
                'page': page,
            },
        )
        return response.json()

    def get_ticket(self, ticket_id: int) -> dict:
        response = self._send_request(
            'get',
            f'{self.base_url}/tickets/{ticket_id}.json',
        )
        return response.json()

    def ticket_history(self, ticket_id: int, page: int = 1) -> dict:
        response = self._send_request(
            'get',
            f'{self.base_url}/tickets/{ticket_id}/audits.json',
            params={
                'per_page': self.PAGE_SIZE,
                'page': page,
            },
        )
        return response.json()

    def list_groups(self, page: int = 1) -> dict:
        response = self._send_request(
            'get',
            f'{self.base_url}/groups.json',
            params={
                'per_page': self.PAGE_SIZE,
                'page': page,
            },
        )
        return response.json()

    def create_group(self, name: str) -> dict:
        payload = {
            'group': {
                'name': name,
            },
        }
        response = self._send_request(
            'post',
            f'{self.base_url}/groups.json',
            payload,
        )
        return response.json()

    def list_ticket_fields(self, page: int = 1) -> dict:
        response = self._send_request(
            'get',
            f'{self.base_url}/ticket_fields.json',
            params={
                'per_page': self.PAGE_SIZE,
                'page': page,
            },
        )
        return response.json()

    def create_ticket_field(
        self,
        name: str,
        type: Optional[str] = None,
    ) -> dict:
        payload = {
            'ticket_field': {
                'title': name,
                'type': type or 'text',
            },
        }
        response = self._send_request(
            'post',
            f'{self.base_url}/ticket_fields.json',
            payload,
        )
        return response.json()

    def approve_ticket(self, ticket_id: int) -> dict:
        # TODO: Fix racing condition here
        required_approvals = 0
        current_approvals = 0

        ticket = self.get_ticket(ticket_id).get('ticket', {})
        custom_fields = ticket.get('custom_fields', {})
        for field in custom_fields:
            if field.get('id') == APPROVAL_COUNT_FIELD_ID:
                current_approvals = field.get('value', 0)

            if field.get('id') == REQUIRED_APPROVALS_FIELD_ID:
                required_approvals = field.get('value', 0)

        payload = {
            'ticket': {
                'custom_fields': [
                    {
                        'id': APPROVAL_COUNT_FIELD_ID,
                        'value': int(current_approvals or 0) + 1,
                    },
                    {
                        'id': APPROVAL_STATUS_FIELD_ID,
                        'value': 'approved' if int(current_approvals or 0) >= int(required_approvals or 0) else 'pending',
                    },
                ],
            }
        }

        response = self._send_request(
            'put',
            f'{self.base_url}/tickets/{ticket_id}.json',
            payload,
        )
        return response.json()

import { useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import api from '../../lib/api'

const REQUIRED_APPROVALS_FIELD_ID = 45498543224083
const APPROVAL_STATUS_FIELD_ID = 45498553040019
const APPROVAL_COUNT_FIELD_ID = 45501405609107

export default function TicketDetail() {
  const { ticketID } = useParams()

  const { data: ticketData, isLoading: ticketIsLoading } = useQuery({
    queryKey: ['tickets', ticketID],
    queryFn: async () => await api(`/tickets/${ticketID}`),
    keepPreviousData: true,
  })
  // console.log(ticketData)
  const requiredApprovals = ticketData?.ticket?.custom_fields.find(field => field.id == REQUIRED_APPROVALS_FIELD_ID)?.value
  const approvalsCount = ticketData?.ticket?.custom_fields.find(field => field.id == APPROVAL_COUNT_FIELD_ID)?.value
  const approvalStatus = ticketData?.ticket?.custom_fields.find(field => field.id == APPROVAL_STATUS_FIELD_ID)?.value
  // console.log(requiredApprovals, approvalsCount, approvalStatus)

  const [ page, setPage ] = useState(1)
  const { data, isLoading } = useQuery({
    queryKey: ['tickets', ticketID, page],
    queryFn: async () => await api(`/tickets/${ticketID}/history`),
    keepPreviousData: true,
  })

  if (isLoading) return <div>Loading....</div>

  const closeTicket = (event) => {
    api(`/tickets/${ticketID}/close`, { method: 'put' }).then(data => {
      // console.log(data)
      window.location.reload()
    })
  }

  const approveTicket = (event) => {
    api(`/tickets/${ticketID}/approve`, { method: 'put' }).then(data => {
      // console.log(data)
      window.location.reload()
    })
  }

  return (
    <div>
      <div className="flex justify-between my-4">
        <h1 className="text-xl">Ticket detail</h1>
        <div className="flex items-center gap-4">
          <button
            className="border rounded-lg px-2 pb-1 bg-green-100 hover:bg-green-200"
            onClick={approveTicket}
          >approve ticket</button>
          <button
            className="border rounded-lg px-2 pb-1 bg-red-100 hover:bg-red-200"
            onClick={closeTicket}
          >close ticket</button>
        </div>
      </div>

      <div className="flex gap-8 mb-5">
        <h2>ID {ticketID}</h2>
        <div>
          {approvalsCount} approvals of {requiredApprovals} required ({approvalStatus})
        </div>
      </div>

      <CommentForm ticketID={ticketID} />
      <AssignForm ticketID={ticketID} />

      <table className="min-w-full bg-white border border-gray-300">
        <thead>
          <tr>
            {['type', 'value', 'field name', 'created at'].map(title => (
              <th key={title} className="py-2 px-4 border-b text-left">{title}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data?.audits?.map(audit => audit?.events?.map(event => (
            <AuditEvent key={event.id} event={event} createdAt={audit?.created_at} />
          ))).flat(1)}
        </tbody>
      </table>
    </div>
  )
}

const AssignForm = ({ ticketID }) => {
  const [ groupsPage, groupsSetPage ] = useState(1)
  const { data, isLoading } = useQuery({
    queryKey: ['groups', groupsPage],
    queryFn: async () => await api(`/groups?page=${groupsPage}`),
    keepPreviousData: true,
  })

  const sendAssignForm = () => {
    const assigneeEmail = document.getElementById('assign').value
    const groupID = document.getElementById('groupID').value

    let payload = {}
    if (assigneeEmail) payload.assignee_email = assigneeEmail
    if (groupID && groupID.toLowerCase() != 'none') payload.group_id = groupID
    if (!Object.entries(payload).length) return

    api(`/tickets/${ticketID}/assign`, { method: 'put', body: JSON.stringify(payload) }).then(
      data => window.location.reload()
    )
  }

  return (
    <div className="bg-gray-100 rounded-lg p-2 mb-4 flex flex-col justify-end">
      <h2 className="text-sm font-medium">Assign ticket</h2>

      <div className="flex gap-4 mt-4">
        <div className="flex-1">
          <label
            htmlFor="assign"
            className="block mb-2 text-xs text-gray-900 dark:text-white"
          >Assignee e-mail</label>
          <input
            id="assign"
            type="email"
            className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500"
            placeholder="eg.: jhon@doe.com"
            required
          />
        </div>
        <div className="flex-1">
          <label
            htmlFor="groupID"
            className="block mb-2 text-xs text-gray-900 dark:text-white"
          >Group</label>
          <select
            id="groupID"
            className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500"
          >
            <option value={null}>None</option>
            { data?.groups?.map(group => (
              <option
                key={group.id}
                value={group.id}
              >{group.name}</option>
            )) }
          </select>
        </div>
      </div>

      <div className="flex justify-between mt-2 items-center">
        <span></span>
        <button
          className="w-fit border rounded-lg px-3 pb-1 bg-blue-100 hover:bg-blue-200"
          onClick={sendAssignForm}
        >save</button>
      </div>
    </div>
  )
}

const CommentForm = ({ ticketID }) => {
  const commentOnTicket = (event) => {
    const payload = JSON.stringify({
      comment: document.getElementById('comment').value,
      is_public: document.getElementById('public').checked
    })
    api(`/tickets/${ticketID}/comment`, { method: 'put', body: payload }).then(data => {
      // console.log(data)
      window.location.reload()
    })
  }

  return (
    <div className="bg-gray-100 rounded-lg p-2 mb-4 flex flex-col justify-end">
      <label
        htmlFor="comment"
        className="block mb-2 text-sm font-medium text-gray-900 dark:text-white"
      >Comment on ticket</label>
      <textarea
        id="comment"
        className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500"
        required
      />

      <div className="flex justify-between mt-2 items-center">
        <div className="ml-2 flex items-start">
          <div className="flex items-center h-5">
            <input id="public" type="checkbox" value="" className="w-4 h-4 border border-gray-300 rounded-sm bg-gray-50 focus:ring-3 focus:ring-blue-300 dark:bg-gray-700 dark:border-gray-600 dark:focus:ring-blue-600 dark:ring-offset-gray-800 dark:focus:ring-offset-gray-800" required />
          </div>
          <label htmlFor="public" className="ms-2 text-sm font-medium text-gray-900 dark:text-gray-300">Is public</label>
        </div>
        <button
          className="w-fit border rounded-lg px-3 pb-1 bg-blue-100 hover:bg-blue-200"
          onClick={commentOnTicket}
        >send</button>
      </div>
    </div>
  )
}

const AuditEvent = ({ event, createdAt }) => {
  const localeDate = new Date(createdAt).toLocaleString(navigator?.language || 'en-us', {
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })

  let fieldName = event?.field_name
  let value = JSON.stringify(event?.value)

  if (event?.type.toLowerCase() == 'notification') {
    fieldName = 'subject | body'
    value = `${event?.subject} | ${event?.body}`
  } else if (event?.type.toLowerCase() == 'comment') {
    fieldName = 'body'
    value = `${event?.body} | attachments: ${event?.attachments?.length ? event?.attachments?.map(att => att.url) : 'none'}`
  } else if (event?.type.toLowerCase() == 'emailccchange') {
    fieldName = 'emails'
    value = `${JSON.stringify(event?.previous_email_ccs)} -> ${JSON.stringify(event?.current_email_ccs)}`
  } else if (event?.type.toLowerCase() == 'followerchange') {
    fieldName = 'emails'
    value = `${JSON.stringify(event?.previous_followers)} -> ${JSON.stringify(event?.current_followers)}`
  }

  return (
    <tr
      className="hover:bg-gray-100"
    >
      <td className="py-2 px-4 border-b">{event?.type}</td>
      <td className="py-2 px-4 border-b">{value}</td>
      <td className="py-2 px-4 border-b">{fieldName}</td>
      <td className="py-2 px-4 border-b">{localeDate}</td>
    </tr>
  )
}

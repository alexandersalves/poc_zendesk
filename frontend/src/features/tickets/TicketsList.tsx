import { useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import api from '../../lib/api'

export default function UsersList() {
  const [ page, setPage ] = useState(1)
  const { data, isLoading } = useQuery({
    queryKey: ['tickets', page],
    queryFn: async () => await api(`/tickets?page=${page}`),
    keepPreviousData: true,
  })

  if (isLoading) return <div>Loading....</div>

  return (
    <div>
      <div className="flex justify-between my-4">
        <h1 className="text-xl">Tickets list</h1>
        <div className="space-x-2">
          <PageButton text={'previous'} onClick={() => setPage(p => Math.max(1, p-1))} />
          <span>on page {page}</span>
          <PageButton text={'next'} onClick={() => setPage(p => p+1)} />
        </div>
      </div>

      <table className="min-w-full bg-white border border-gray-300">
        <thead>
          <tr>
            {['status', 'subject', 'requester', 'created at', 'priority'].map(title => (
              <th key={title} className="py-2 px-4 border-b text-left">{title}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data?.tickets?.map((ticket) => <Ticket key={ticket?.id} ticket={ticket} />)}
        </tbody>
      </table>

      <div className="flex py-4 justify-end">
        {data?.count || '?'} total items
      </div>
    </div>
  )
}

const PageButton = ({text, onClick}) => {
  return (
    <button
      className="border rounded-lg px-2 pb-1 bg-gray-100"
      onClick={onClick}
    >{text}</button>
  )
}

const Ticket = ({ticket}) => {
  const navigate = useNavigate()
  const localeDate = new Date(ticket?.created_at).toLocaleString(navigator?.language || 'en-us', {
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
  return (
    <tr
      className="hover:bg-gray-100 cursor-pointer"
      title={ticket?.description}
      onClick={() => navigate(`/tickets/${ticket?.id}`)}
    >
      <td className="py-2 px-4 border-b">{ticket?.status}</td>
      <td className="py-2 px-4 border-b">{ticket?.subject}</td>
      <td className="py-2 px-4 border-b">{ticket?.recipient}</td>
      <td className="py-2 px-4 border-b">{localeDate}</td>
      <td className="py-2 px-4 border-b">{ticket?.priority}</td>
    </tr>
  )
}

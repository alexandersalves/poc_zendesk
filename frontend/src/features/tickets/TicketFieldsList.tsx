import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import api from '../../lib/api'

export default function TicketFieldsList() {
  const [ page, setPage ] = useState(1)
  const { data, isLoading } = useQuery({
    queryKey: ['ticket-fields', page],
    queryFn: async () => await api(`/tickets/fields?page=${page}`),
    keepPreviousData: true,
  })

  if (isLoading) return <div>Loading....</div>

  const sendForm = (event) => {
    event.preventDefault()
    event.stopPropagation()

    const payload = JSON.stringify({
      name: document.getElementById('ticketFieldName').value,
      type: document.getElementById('ticketFieldType').value
    })

    api('/tickets/fields', { method: 'post', body: payload }).then(
      data => window.location.reload()
    )
  }

  return (
    <div>
      <div className="flex justify-between my-4">
        <h1 className="text-xl">Ticket fields list</h1>
        <div className="space-x-2">
          <PageButton text={'previous'} onClick={() => setPage(p => Math.max(1, p-1))} />
          <span>on page {page}</span>
          <PageButton text={'next'} onClick={() => setPage(p => p+1)} />
        </div>
      </div>

      <form className="mx-auto flex flex-row gap-4 mb-5" onSubmit={sendForm}>
        <div className="flex-1 max-w-[500px]">
          <label
            htmlFor="ticketFieldName"
            className="block mb-2 text-sm font-medium text-gray-900 dark:text-white"
          >field name</label>
          <div className="flex gap-4">
            <input
              id="ticketFieldName"
              type="text"
              className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500"
              required
            />
          </div>
        </div>
        <div className="flex-1 max-w-[250px]">
          <label
            htmlFor="ticketFieldType"
            className="block mb-2 text-sm font-medium text-gray-900 dark:text-white"
          >Field type</label>
          <div className="flex gap-4">
            <select
              id="ticketFieldType"
              className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500"
            >
              <option value={'text'}>text</option>
              <option value={'textarea'}>text area</option>
              <option value={'checkbox'}>checkbox</option>
              <option value={'date'}>date</option>
              <option value={'integer'}>integer</option>
              <option value={'decimal'}>decimal</option>
              <option value={'regexp'}>regex</option>
              <option value={'partialcreditcard'}>partial credit card</option>
              <option value={'multiselect'}>multi select</option>
              <option value={'tagger'}>tagger</option>
              <option value={'lookup'}>lookup</option>
            </select>
            <button
              type="submit"
              className="text-white bg-blue-700 hover:bg-blue-800 focus:ring-4 focus:outline-none focus:ring-blue-300 font-medium rounded-lg text-sm w-full sm:w-auto px-5 py-2.5 text-center dark:bg-blue-600 dark:hover:bg-blue-700 dark:focus:ring-blue-800"
            >Create</button>
          </div>
        </div>
      </form>

      <table className="min-w-full bg-white border border-gray-300">
        <thead>
          <tr>
            {['id', 'title', 'description', 'type', 'active', 'required', 'created at'].map(title => (
              <th key={title} className="py-2 px-4 border-b text-left">{title}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data?.ticket_fields?.map((ticket_field) => <TicketField key={ticket_field?.id} ticket_field={ticket_field} />)}
        </tbody>
      </table>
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

const TicketField = ({ticket_field}) => {
  const localeDate = new Date(ticket_field?.created_at).toLocaleString(navigator?.language || 'en-us', {
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
  return (
    <tr className="hover:bg-gray-100">
      <td className="py-2 px-4 border-b">{ticket_field?.id}</td>
      <td className="py-2 px-4 border-b">{ticket_field?.title}</td>
      <td className="py-2 px-4 border-b">{ticket_field?.description}</td>
      <td className="py-2 px-4 border-b">{ticket_field?.type}</td>
      <td className="py-2 px-4 border-b">{ticket_field?.active?.toLocaleString()}</td>
      <td className="py-2 px-4 border-b">{ticket_field?.required?.toLocaleString()}</td>
      <td className="py-2 px-4 border-b">{localeDate}</td>
    </tr>
  )
}

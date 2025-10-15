import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import api from '../../lib/api'

export default function GroupsList() {
  const [ page, setPage ] = useState(1)
  const { data, isLoading } = useQuery({
    queryKey: ['groups', page],
    queryFn: async () => await api(`/groups?page=${page}`),
    keepPreviousData: true,
  })

  if (isLoading) return <div>Loading....</div>

  const sendForm = (event) => {
    event.preventDefault()
    event.stopPropagation()

    const payload = JSON.stringify({
      name: document.getElementById('groupName').value
    })

    api('/groups', { method: 'post', body: payload }).then(
      data => window.location.reload()
    )
  }

  return (
    <div>
      <div className="flex justify-between my-4">
        <h1 className="text-xl">Groups list</h1>
        <div className="space-x-2">
          <PageButton text={'previous'} onClick={() => setPage(p => Math.max(1, p-1))} />
          <span>on page {page}</span>
          <PageButton text={'next'} onClick={() => setPage(p => p+1)} />
        </div>
      </div>

      <form className="mx-auto flex mb-5" onSubmit={sendForm}>
        <div className="flex-1 max-w-[500px]">
          <label
            htmlFor="groupName"
            className="block mb-2 text-sm font-medium text-gray-900 dark:text-white"
          >group name</label>
          <div className="flex gap-4">
            <input
              id="groupName"
              type="text"
              className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500"
              required
            />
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
            {['id', 'name', 'public', 'deleted', 'default', 'created at'].map(title => (
              <th key={title} className="py-2 px-4 border-b text-left">{title}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data?.groups?.map((group) => <Group key={group?.id} group={group} />)}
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

const Group = ({group}) => {
  const localeDate = new Date(group?.created_at).toLocaleString(navigator?.language || 'en-us', {
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
  return (
    <tr
      className="hover:bg-gray-100"
      title={group?.description}
    >
      <td className="py-2 px-4 border-b">{group?.id}</td>
      {/* <td className="py-2 px-4 border-b">{group?.url}</td> */}
      <td className="py-2 px-4 border-b">{group?.name}</td>
      <td className="py-2 px-4 border-b">{group?.is_public?.toLocaleString()}</td>
      <td className="py-2 px-4 border-b">{group?.deleted?.toLocaleString()}</td>
      <td className="py-2 px-4 border-b">{group?.default?.toLocaleString()}</td>
      <td className="py-2 px-4 border-b">{localeDate}</td>
    </tr>
  )
}

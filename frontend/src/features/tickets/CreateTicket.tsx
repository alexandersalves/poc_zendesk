import { useNavigate } from 'react-router-dom'
import api from "../../lib/api"

export default function CreateTicket() {
  const navigate = useNavigate()

  const sendForm = (event) => {
    event.preventDefault()
    event.stopPropagation()

    const form = new FormData()
    const elements = event.currentTarget.elements
    form.append('subject', elements.subject.value)
    form.append('description', elements.description.value)
    form.append('priority', elements.priority.value)
    elements.collaborators.value.split(',').map(
      collaborator => form.append('collaborators', collaborator)
    )
    elements.email_ccs.value.split(',').map(
      email_cc => form.append('email_ccs', email_cc)
    )
    Array.from(elements.attachments.files).map(
      file => form.append('files', file, file.name)
    )

    // console.log(Object.fromEntries(form))
    // console.log(elements.attachments)
    // console.log(Array.from(elements.attachments.files))
    // console.log(form)

    api('/tickets', { method: 'post', body: form }).then(
      data => navigate(`/tickets/${data?.ticket?.id}`)
    )
  }

  return (
    <div>
      <div className="flex justify-between my-4">
        <h1 className="text-xl">Create a ticket</h1>
      </div>

      <form className="mx-auto" onSubmit={sendForm}>

        <div className="mb-5 flex gap-8">
          <div className="flex-1 max-w-[500px]">
            <label
              htmlFor="subject"
              className="block mb-2 text-sm font-medium text-gray-900 dark:text-white"
            >Subject</label>
            <input
              id="subject"
              type="text"
              className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500"
              required
            />
          </div>

          <div className="w-[100px]">
            <label
              htmlFor="priority"
              className="block mb-2 text-sm font-medium text-gray-900 dark:text-white"
            >Priority</label>
            <select
              id="priority"
              className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500"
            >
              <option>low</option>
              <option>normal</option>
              <option>high</option>
            </select>
          </div>
        </div>

        <div className="mb-5">
          <label
            htmlFor="description"
            className="block mb-2 text-sm font-medium text-gray-900 dark:text-white"
          >Ticket description</label>
          <textarea
            id="description"
            className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500"
            required
          />
        </div>

        <div className="mb-5">
          <label
            htmlFor="email_ccs"
            className="block mb-2 text-sm font-medium text-gray-900 dark:text-white"
          >e-mail ccs (external)</label>
          <input
            id="email_ccs"
            type="text"
            className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500"
            aria-describedby="email_ccs_help"
          />
          <div
            id="email_ccs_help"
            className="mt-1 text-sm text-gray-500 dark:text-gray-300"
          >Comma separated</div>
        </div>

        <div className="mb-5">
          <label
            htmlFor="collaborators"
            className="block mb-2 text-sm font-medium text-gray-900 dark:text-white"
          >collaborators (internal)</label>
          <input
            id="collaborators"
            type="text"
            className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500"
            aria-describedby="collaborators_help"
          />
          <div
            id="collaborators_help"
            className="mt-1 text-sm text-gray-500 dark:text-gray-300"
          >Comma separated</div>
        </div>

        <div className="mb-5">
          <label
            className="block mb-2 text-sm font-medium text-gray-900 dark:text-white"
            htmlFor="attachments"
          >Attachments</label>
          <input
            id="attachments"
            type="file"
            className="block w-full max-w-[630px] text-sm text-gray-900 border border-gray-300 rounded-sm cursor-pointer bg-gray-50 dark:text-gray-400 focus:outline-none dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400"
            aria-describedby="attachments_help"
            multiple
          />
          <div
            id="attachments_help"
            className="mt-1 text-sm text-gray-500 dark:text-gray-300"
          >Attach useful files to your ticket</div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            className="text-white bg-blue-700 hover:bg-blue-800 focus:ring-4 focus:outline-none focus:ring-blue-300 font-medium rounded-lg text-sm w-full sm:w-auto px-5 py-2.5 text-center dark:bg-blue-600 dark:hover:bg-blue-700 dark:focus:ring-blue-800"
          >Create</button>
        </div>
      </form>
    </div>
  )
}

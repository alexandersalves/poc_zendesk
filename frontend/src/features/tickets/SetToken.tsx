import { useState } from 'react'
import { useAuth } from '../../app/auth.store'

export default function SetToken() {
  const [ token, setToken ] = useState(useAuth.getState().token || '')

  const saveToken = (event) => {
    const text = event.currentTarget.value
    console.log(text)
    useAuth.getState().setToken(text)
    setToken(text)
  }

  return (
    <div>
      <h1 className="text-xl">Setup your Auth0 credentials</h1>

      <div className="flex-1 my-5">
        <label
          htmlFor="token"
          className="block mb-2 text-xs text-gray-900 dark:text-white"
        >Put your token here</label>
        <textarea
          id="token"
          type="text"
          value={token}
          onChange={saveToken}
          className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500"
          rows="5"
          required
        />
      </div>
    </div>
  )
}

import { Outlet, Link } from 'react-router-dom'

export default function BaseLayout() {
  return (
    <div className="min-h-screen max-h-screen flex">
      <aside className="w-64 p-4 border-r space-y-2">
        <Link to="/" className="block hover:underline">Dashboard</Link>
        <Link to="/tickets" className="block hover:underline">Tickets</Link>
        <Link to="/tickets/create" className="block hover:underline">Create ticket</Link>
        <Link to="/groups" className="block hover:underline">Groups</Link>
        <Link to="/tickets/fields" className="block hover:underline">Ticket fields</Link>
        <Link to="/token" className="block hover:underline">Set token</Link>
      </aside>
      <main className="flex-1 p-6 overflow-y-auto">
        <Outlet />
      </main>
    </div>
  )
}

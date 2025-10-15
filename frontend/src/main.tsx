import React from 'react'
import ReactDom from 'react-dom/client'
import { RouterProvider, createBrowserRouter } from 'react-router-dom'
import { Providers } from './app/providers'
import BaseLayout from './components/layout/BaseLayout'
import Login from './pages/Dashboard'
import Dashboard from './pages/Dashboard'
import TicketsList from './features/tickets/TicketsList'
import CreateTicket from './features/tickets/CreateTicket'
import TicketDetail from './features/tickets/TicketDetail'
import GroupsList from './features/tickets/GroupsList'
import TicketFieldsList from './features/tickets/TicketFieldsList'
import SetToken from './features/tickets/SetToken'
import './styles/index.css'

const router = createBrowserRouter([
  { path: '/login', element: <Login /> },
  {
    path: '/',
    element: <BaseLayout />,
    children: [
      { path: 'tickets', element: <TicketsList /> },
      { path: 'tickets/create', element: <CreateTicket /> },
      { path: 'tickets/:ticketID', element: <TicketDetail /> },
      { path: 'groups', element: <GroupsList /> },
      { path: 'tickets/fields', element: <TicketFieldsList /> },
      { path: 'token', element: <SetToken /> },
      { path: '', element: <Dashboard /> },
    ]
  }
])

ReactDom.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <Providers>
      <RouterProvider router={router} />
    </Providers>
  </React.StrictMode>
)

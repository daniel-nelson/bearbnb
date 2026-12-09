import { createBrowserRouter } from 'react-router'
import Auth from './pages/Auth'
import Home from './pages/Home'
import PlaceDetail from './pages/PlaceDetail'

export const router = createBrowserRouter([
  { path: '/', element: <Home /> },
  { path: '/auth', element: <Auth /> },
  { path: '/places/:id', element: <PlaceDetail /> },
])

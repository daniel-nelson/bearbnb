import { createBrowserRouter } from 'react-router'
import RootLayout from './components/RootLayout'
import Auth from './pages/Auth'
import Home from './pages/Home'
import PlaceDetail from './pages/PlaceDetail'

export const router = createBrowserRouter([
  {
    element: <RootLayout />,
    children: [
      { path: '/', element: <Home /> },
      { path: '/auth', element: <Auth /> },
      { path: '/places/:id', element: <PlaceDetail /> },
      {
        // host pages load only for those who go hosting
        path: '/host',
        lazy: async () => ({ Component: (await import('./pages/host/HostLayout')).default }),
        children: [
          { path: 'places', lazy: async () => ({ Component: (await import('./pages/host/HostPlaces')).default }) },
          { path: 'places/new', lazy: async () => ({ Component: (await import('./pages/host/HostPlaceNew')).default }) },
          { path: 'places/:id', lazy: async () => ({ Component: (await import('./pages/host/HostPlaceShow')).default }) },
          { path: 'places/:id/edit', lazy: async () => ({ Component: (await import('./pages/host/HostPlaceEdit')).default }) },
          {
            path: 'places/:placeId/rooms/new',
            lazy: async () => ({ Component: (await import('./pages/host/HostRoomNew')).default }),
          },
          {
            path: 'places/:placeId/rooms/:id',
            lazy: async () => ({ Component: (await import('./pages/host/HostRoomShow')).default }),
          },
          {
            path: 'places/:placeId/rooms/:id/edit',
            lazy: async () => ({ Component: (await import('./pages/host/HostRoomEdit')).default }),
          },
        ],
      },
    ],
  },
])

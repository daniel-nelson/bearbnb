import { Outlet } from 'react-router'
import { ConsentGate } from './ConsentGate'

export default function RootLayout() {
  return (
    <>
      <Outlet />
      <ConsentGate />
    </>
  )
}

'use client'
import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Sidebar from '@/components/layout/Sidebar'
import useAuthStore from '@/store/useAuthStore'

export default function DashboardLayout({ children }) {
  const { usuario, empresaActiva, verificarSesion } = useAuthStore()
  const router = useRouter()

  useEffect(() => {
    verificarSesion()
  }, [])

  useEffect(() => {
    if (!usuario) {
      router.push('/login')
      return
    }
    if (usuario && !empresaActiva) {
      router.push('/setup')
    }
  }, [usuario, empresaActiva])

  if (!usuario || !empresaActiva) return null

  return (
    <div style={{ display: 'flex', height: '100vh', background: 'var(--bg-main)', overflow: 'hidden' }}>
      <Sidebar />
      <main style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        {children}
      </main>
    </div>
  )
}
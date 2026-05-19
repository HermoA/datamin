import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import Cookies from 'js-cookie'
import api from '@/lib/api'

const useAuthStore = create(
  persist(
    (set, get) => ({
      usuario:        null,
      empresaActiva:  null,
      cargando:       false,

      // ── Login ──────────────────────────────
      login: async (email, password) => {
        set({ cargando: true })
        const { data } = await api.post('/auth/login', { email, password })
        const empresaActiva = data.usuario.empresas?.[0] || null
        set({
          usuario:       data.usuario,
          empresaActiva,
          cargando:      false,
        })
        return data.usuario
      },

      // ── Register ───────────────────────────
      register: async (nombre, email, password, codigo) => {
        set({ cargando: true })
        const { data } = await api.post('/auth/register', { nombre, email, password, codigo })
        set({ cargando: false })
        return data
      },

      // ── Logout ─────────────────────────────
      logout: async () => {
        await api.post('/auth/logout')
        Cookies.remove('token')
        set({ usuario: null, empresaActiva: null })
      },

      // ── Cambiar empresa activa ──────────────
      setEmpresaActiva: (empresa) => set({ empresaActiva: empresa }),

      // ── Verificar sesión ───────────────────
      verificarSesion: async () => {
        try {
          const { data } = await api.get('/auth/me')
          const empresaActiva = get().empresaActiva || data.usuario.empresas?.[0] || null
          set({ usuario: data.usuario, empresaActiva })
        } catch {
          set({ usuario: null, empresaActiva: null })
        }
      },

      // ── Helpers ────────────────────────────
      estaAutenticado: () => !!get().usuario,
      rolActual: () => get().empresaActiva?.rol || null,
      puedeEditar: () => ['PROPIETARIO','ADMIN','OPERADOR','CONTADOR'].includes(get().empresaActiva?.rol),
      esAdmin: () => ['PROPIETARIO','ADMIN'].includes(get().empresaActiva?.rol),
    }),
    {
      name:    'auth-store',
      partialize: (state) => ({
        usuario:       state.usuario,
        empresaActiva: state.empresaActiva,
      }),
    }
  )
)

export default useAuthStore

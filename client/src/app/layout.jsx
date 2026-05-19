import './globals.css'

export const metadata = {
  title:       'Electron Metals — Liquidaciones',
  description: 'Sistema de liquidaciones mineras',
}

export default function RootLayout({ children }) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  )
}

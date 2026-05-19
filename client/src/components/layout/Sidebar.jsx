"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  IconLayoutDashboard,
  IconPackage,
  IconTruck,
  IconReceipt,
  IconChartBar,
  IconPercentage,
  IconUsers,
  IconBuilding,
  IconMountain,
  IconLogout,
} from "@tabler/icons-react";
import useAuthStore from "@/store/useAuthStore";
import { useRouter } from "next/navigation";

const NAV = [
  {
    label: "Principal",
    items: [
      { href: "/dashboard", icon: IconLayoutDashboard, label: "Dashboard" },
      { href: "/lotes", icon: IconPackage, label: "Lotes" },
      { href: "/cargas", icon: IconTruck, label: "Cargas" },
      { href: "/liquidaciones", icon: IconReceipt, label: "Liquidaciones" },
    ],
  },
  {
    label: "Reportes",
    items: [
      { href: "/estadisticas", icon: IconChartBar, label: "Estadísticas" },
      { href: "/retenciones", icon: IconPercentage, label: "Retenciones" },
    ],
  },
  {
    label: "Configuración",
    items: [
      { href: "/usuarios", icon: IconUsers, label: "Usuarios" },
      { href: "/cooperativas", icon: IconBuilding, label: "Cooperativas" },
    ],
  },
];

export default function Sidebar() {
  const pathname = usePathname();
  const { usuario, empresaActiva, logout } = useAuthStore();
  const router = useRouter();

  const handleLogout = async () => {
    await logout();
    router.push("/login");
  };

  const iniciales =
    usuario?.nombre
      ?.split(" ")
      .map((n) => n[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() || "U";

  return (
    <aside
      style={{
        width: "220px",
        background: "var(--bg-sidebar)",
        borderRight: "0.5px solid var(--border)",
        display: "flex",
        flexDirection: "column",
        flexShrink: 0,
        height: "100vh",
        position: "sticky",
        top: 0,
      }}
    >
      {/* Logo */}
      <div
        style={{
          padding: "20px 20px 20px",
          borderBottom: "0.5px solid var(--border)",
          display: "flex",
          alignItems: "center",
          gap: 10,
        }}
      >
        <div
          style={{
            width: 32,
            height: 32,
            background: "var(--accent)",
            borderRadius: 8,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
          }}
        >
          <IconMountain size={16} color="var(--accent-light)" />
        </div>
        <div>
          <div
            style={{
              fontSize: 13,
              fontWeight: 500,
              color: "var(--text-primary)",
              lineHeight: 1.2,
            }}
          >
            {empresaActiva?.nombre || "Electron Metals"}
          </div>
          <div
            style={{ fontSize: 11, color: "var(--text-muted)", marginTop: 2 }}
          >
            Liquidaciones
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, padding: "16px 0", overflowY: "auto" }}>
        {NAV.map((grupo) => (
          <div key={grupo.label} style={{ marginBottom: 16 }}>
            <div
              style={{
                fontSize: 10,
                color: "var(--text-muted)",
                textTransform: "uppercase",
                letterSpacing: "0.08em",
                padding: "0 20px 8px",
              }}
            >
              {grupo.label}
            </div>
            {grupo.items.map(({ href, icon: Icon, label }) => {
              const active =
                pathname === href || pathname.startsWith(href + "/");
              return (
                <Link
                  key={href}
                  href={href}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    padding: "9px 20px",
                    fontSize: 13,
                    textDecoration: "none",
                    color: active
                      ? "var(--text-primary)"
                      : "var(--text-secondary)",
                    background: active ? "rgba(31,107,79,0.15)" : "transparent",
                    borderLeft: `2px solid ${active ? "var(--accent)" : "transparent"}`,
                    transition: "all 0.15s",
                  }}
                >
                  <Icon size={16} />
                  {label}
                </Link>
              );
            })}
          </div>
        ))}
      </nav>

      {/* Footer usuario */}
      <div
        style={{ padding: "14px 20px", borderTop: "0.5px solid var(--border)" }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div
            style={{
              width: 30,
              height: 30,
              borderRadius: "50%",
              background: "var(--bg-topbar)",
              border: "1px solid rgba(31,107,79,0.4)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 11,
              fontWeight: 500,
              color: "var(--accent-light)",
              flexShrink: 0,
            }}
          >
            {iniciales}
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div
              style={{
                fontSize: 12,
                color: "var(--text-primary)",
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {usuario?.nombre}
            </div>
            <div style={{ fontSize: 10, color: "var(--text-muted)" }}>
              {empresaActiva?.rol || "—"}
            </div>
          </div>
          <button
            onClick={handleLogout}
            title="Cerrar sesión"
            style={{
              background: "none",
              border: "none",
              cursor: "pointer",
              color: "var(--text-muted)",
              padding: 4,
              display: "flex",
            }}
          >
            <IconLogout size={15} />
          </button>
        </div>
      </div>
    </aside>
  );
}

"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  IconMountain,
  IconMail,
  IconLock,
  IconUser,
  IconTicket,
  IconEye,
  IconEyeOff,
} from "@tabler/icons-react";
import useAuthStore from "@/store/useAuthStore";

// ── Field fuera del componente para evitar re-montaje ──
function Field({
  label,
  icon: Icon,
  name,
  type = "text",
  placeholder,
  required = true,
  extra,
  value,
  onChange,
  verPass,
  setVerPass,
}) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
      <label
        style={{
          fontSize: 11,
          fontWeight: 500,
          color: "rgba(255,255,255,0.35)",
          textTransform: "uppercase",
          letterSpacing: "0.06em",
        }}
      >
        {label}{" "}
        {!required && (
          <span style={{ color: "rgba(255,255,255,0.2)", fontWeight: 400 }}>
            (opcional)
          </span>
        )}
      </label>
      <div style={{ position: "relative" }}>
        <Icon
          size={15}
          style={{
            position: "absolute",
            left: 12,
            top: "50%",
            transform: "translateY(-50%)",
            color: "rgba(255,255,255,0.25)",
            pointerEvents: "none",
          }}
        />
        <input
          type={name === "password" ? (verPass ? "text" : "password") : type}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          required={required}
          style={{
            paddingLeft: 36,
            paddingRight: name === "password" ? 36 : 12,
          }}
        />
        {name === "password" && (
          <button
            type="button"
            onClick={() => setVerPass((v) => !v)}
            style={{
              position: "absolute",
              right: 10,
              top: "50%",
              transform: "translateY(-50%)",
              background: "none",
              border: "none",
              cursor: "pointer",
              color: "rgba(255,255,255,0.25)",
              display: "flex",
              padding: 0,
            }}
          >
            {verPass ? <IconEyeOff size={15} /> : <IconEye size={15} />}
          </button>
        )}
      </div>
      {extra && (
        <p
          style={{
            fontSize: 11,
            color: "rgba(255,255,255,0.25)",
            marginTop: 2,
          }}
        >
          {extra}
        </p>
      )}
    </div>
  );
}

// ── Página ────────────────────────────────────
export default function RegisterPage() {
  const router = useRouter();
  const { register } = useAuthStore();

  const [form, setForm] = useState({
    nombre: "",
    email: "",
    password: "",
    codigo: "",
  });
  const [verPass, setVerPass] = useState(false);
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(false);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setCargando(true);
    try {
      await register(
        form.nombre,
        form.email,
        form.password,
        form.codigo || undefined,
      );
      router.push("/login?registered=1");
    } catch (err) {
      setError(err.response?.data?.message || "Error al registrarse");
    } finally {
      setCargando(false);
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#111111",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 20,
      }}
    >
      <div style={{ width: "100%", maxWidth: 400 }}>
        {/* Logo */}
        <div style={{ textAlign: "center", marginBottom: 28 }}>
          <div
            style={{
              width: 52,
              height: 52,
              background: "#1F6B4F",
              borderRadius: 14,
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              marginBottom: 14,
            }}
          >
            <IconMountain size={26} color="#a8d5c2" />
          </div>
          <h1
            style={{
              fontSize: 20,
              fontWeight: 500,
              color: "#e8e6e0",
              margin: 0,
            }}
          >
            Electron Metals
          </h1>
          <p
            style={{
              fontSize: 13,
              color: "rgba(255,255,255,0.3)",
              marginTop: 4,
            }}
          >
            Sistema de liquidaciones mineras
          </p>
        </div>

        {/* Card */}
        <div
          style={{
            background: "#0D2E1B",
            border: "0.5px solid rgba(31,107,79,0.25)",
            borderRadius: 14,
            padding: 28,
          }}
        >
          <h2
            style={{
              fontSize: 15,
              fontWeight: 500,
              color: "#e8e6e0",
              marginBottom: 20,
            }}
          >
            Crear cuenta
          </h2>

          <form
            onSubmit={handleSubmit}
            style={{ display: "flex", flexDirection: "column", gap: 14 }}
          >
            <Field
              label="Nombre completo"
              icon={IconUser}
              name="nombre"
              placeholder="Tu nombre"
              value={form.nombre}
              onChange={set("nombre")}
            />

            <Field
              label="Email"
              icon={IconMail}
              name="email"
              type="email"
              placeholder="tu@email.com"
              value={form.email}
              onChange={set("email")}
            />

            <Field
              label="Contraseña"
              icon={IconLock}
              name="password"
              placeholder="Mínimo 6 caracteres"
              value={form.password}
              onChange={set("password")}
              verPass={verPass}
              setVerPass={setVerPass}
            />

            <Field
              label="Código de invitación"
              icon={IconTicket}
              name="codigo"
              placeholder="Ej: A3K9XZ2F1B"
              required={false}
              value={form.codigo}
              onChange={set("codigo")}
              extra="Si tienes un código, te unirás a la empresa automáticamente"
            />

            {error && (
              <div
                style={{
                  padding: "10px 14px",
                  background: "var(--danger-bg)",
                  border: "0.5px solid var(--danger)",
                  borderRadius: 8,
                  fontSize: 13,
                  color: "var(--danger)",
                }}
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={cargando}
              style={{
                marginTop: 4,
                padding: "10px 0",
                background: cargando ? "rgba(31,107,79,0.5)" : "#1F6B4F",
                border: "none",
                borderRadius: 8,
                color: "#e8f5f0",
                fontSize: 14,
                fontWeight: 500,
                cursor: cargando ? "not-allowed" : "pointer",
                fontFamily: "inherit",
                transition: "background 0.15s",
              }}
            >
              {cargando ? "Creando cuenta..." : "Crear cuenta"}
            </button>
          </form>

          <p
            style={{
              marginTop: 20,
              textAlign: "center",
              fontSize: 13,
              color: "rgba(255,255,255,0.3)",
            }}
          >
            ¿Ya tienes cuenta?{" "}
            <a
              href="/login"
              style={{ color: "#a8d5c2", textDecoration: "none" }}
            >
              Inicia sesión
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}

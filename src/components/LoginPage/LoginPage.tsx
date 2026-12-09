import { useState, type FormEvent, type ReactNode } from "react";
import { Tooltip } from "../Tooltip";

const YEAR = new Date().getFullYear();

export interface LoginValues {
  user: string;
  password: string;
  remember: boolean;
}

export interface LoginPageProps {
  logo: ReactNode;
  appName?: string;
  tagline?: string;
  userLabel?: string;
  userPlaceholder?: string;
  onSubmit: (values: LoginValues) => void | Promise<void>;
  /** Mensaje de error (ej. "Usuario o contraseña incorrectos") */
  error?: string;
  /** Muestra el botón cargando y bloquea el formulario */
  loading?: boolean;
  onForgotPassword?: () => void;
  /** Si se pasa, muestra el botón "Continuar con Google" */
  onGoogleLogin?: () => void;
  /** Ícono oficial de Google (descárgalo del kit de marca de Google y pásalo aquí) */
  googleIcon?: ReactNode;
  /** Si se pasa, muestra "← Volver al inicio" (ej. regresar al portal) */
  onBack?: () => void;
}

/*
 ┌───────────────────────────┬──────────────────────────────┐
 │                           │        Iniciar sesión        │
 │          🐙               │  Ingresa tus credenciales…   │
   Usuario  [______________]  │
 │  Equipo de desarrollo…    │   Contraseña [__________ 👁] │
 │                           │   ☐ Recordarme   ¿Olvidaste? │
 │  (panel de marca, solo    │   [      Ingresar       ]    │
 │   en pantallas grandes)   │   ──────── o ────────        │
 │                           │   [ (G) Continuar con Google]│
 └───────────────────────────┴──────────────────────────────┘
*/
export function LoginPage({
  logo,
  appName = "KST-DEVs",
  tagline = "Equipo de desarrollo de software",
  userLabel = "Usuario o correo",
  userPlaceholder = "usuario@empresa.com",
  onSubmit,
  error,
  loading = false,
  onForgotPassword,
  onGoogleLogin,
  googleIcon,
  onBack,
}: LoginPageProps) {
  const [user, setUser] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(false);
  const [show, setShow] = useState(false);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (loading) return;
    onSubmit({ user: user.trim(), password, remember });
  };

  const input =
    "h-12 w-full rounded-lg border border-neutral-800 bg-neutral-900 px-4 text-sm text-neutral-100 placeholder:text-neutral-500 focus:border-red-700 focus:outline-none focus:ring-2 focus:ring-red-900/40 disabled:opacity-50";

  return (
    <div className="flex min-h-screen bg-page text-neutral-100">
      {/* ===== PANEL DE MARCA (solo pantallas grandes) ===== */}
      <div className="relative hidden flex-1 flex-col items-center justify-center gap-5 overflow-hidden border-r border-neutral-800 bg-neutral-950 lg:flex">
        <div className="pointer-events-none absolute h-[28rem] w-[28rem] rounded-full bg-red-900/20 blur-3xl" />
        <div className="kst-logo-surface relative flex h-48 w-48 items-center justify-center">{logo}</div>
        {tagline && <p className="relative text-center text-neutral-500">{tagline}</p>}
      </div>

      {/* ===== FORMULARIO ===== */}
      <div className="relative flex flex-1 items-center justify-center p-6">
        {onBack && (
          <button
            type="button"
            onClick={onBack}
            className="absolute left-6 top-6 text-sm text-neutral-500 hover:text-neutral-100"
          >
            ← Volver al inicio
          </button>
        )}
        <form onSubmit={submit} className="w-full max-w-sm space-y-6" noValidate>
          {/* Logo pequeño en móvil */}
          <div className="flex justify-center lg:hidden">
            <div className="kst-logo-surface flex h-24 w-24 items-center justify-center">{logo}</div>
          </div>

          <div className="text-center">
            <h1 className="text-2xl font-semibold">Iniciar sesión</h1>
            <p className="mt-1 text-sm text-neutral-500">Ingresa tus credenciales para continuar</p>
          </div>

          {error && (
            <div role="alert" className="flex items-start gap-3 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-700 dark:text-red-300">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="mt-0.5 h-4 w-4 shrink-0">
                <circle cx="12" cy="12" r="9" />
                <path d="M12 8v5M12 16h.01" />
              </svg>
              {error}
            </div>
          )}

          <div className="space-y-4">
            <label className="block space-y-1.5">
              <span className="text-sm text-neutral-400">{userLabel}</span>
              <input
                type="text"
                autoComplete="username"
                autoFocus
                required
                disabled={loading}
                value={user}
                onChange={(e) => setUser(e.target.value)}
                placeholder={userPlaceholder}
                className={input}
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-sm text-neutral-400">Contraseña</span>
              <span className="relative block">
                <input
                  type={show ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  disabled={loading}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className={`${input} pr-12`}
                />
                <span className="absolute right-2 top-1/2 -translate-y-1/2">
                <Tooltip text={show ? "Ocultar contraseña" : "Mostrar contraseña"}>
                <button
                  type="button"
                  onClick={() => setShow((v) => !v)}
                  aria-label={show ? "Ocultar contraseña" : "Mostrar contraseña"}
                  className="flex h-8 w-8 items-center justify-center rounded-md text-neutral-500 hover:text-neutral-100"
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="h-5 w-5">
                    <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" />
                    <circle cx="12" cy="12" r="3" />
                    {show && <path d="m3 3 18 18" />}
                  </svg>
                </button>
                </Tooltip>
                </span>
              </span>
            </label>
          </div>

          <div className="flex items-center justify-between text-sm">
            <label className="flex cursor-pointer select-none items-center gap-2 text-neutral-400">
              <input
                type="checkbox"
                checked={remember}
                onChange={(e) => setRemember(e.target.checked)}
                className="h-4 w-4 accent-red-600"
              />
              Recordarme
            </label>
            {onForgotPassword && (
              <button type="button" onClick={onForgotPassword} className="text-red-700 hover:text-red-800 dark:text-red-400 dark:hover:text-red-300">
                ¿Olvidaste tu contraseña?
              </button>
            )}
          </div>

          <button
            type="submit"
            disabled={loading || !user.trim() || !password}
            className="flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-red-700 text-sm font-semibold text-white transition-colors hover:bg-red-600 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading && (
              <svg viewBox="0 0 24 24" className="h-4 w-4 animate-spin" fill="none">
                <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity="0.3" strokeWidth="3" />
                <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
              </svg>
            )}
            {loading ? "Ingresando…" : "Ingresar"}
          </button>

          {onGoogleLogin && (
            <>
              {/* SEPARADOR */}
              <div className="flex items-center gap-3 text-xs text-neutral-500">
                <span className="h-px flex-1 bg-neutral-800" />o<span className="h-px flex-1 bg-neutral-800" />
              </div>

              {/* GOOGLE (estilo oscuro oficial) */}
              <button
                type="button"
                onClick={onGoogleLogin}
                disabled={loading}
                className="flex h-12 w-full items-center justify-center gap-3 rounded-lg border border-[#8e918f] bg-[#131314] text-sm font-medium text-[#e3e3e3] transition-colors hover:bg-[#1f1f20] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {googleIcon && <span className="flex h-5 w-5 items-center justify-center">{googleIcon}</span>}
                Continuar con Google
              </button>
            </>
          )}

          <p className="text-center text-xs text-neutral-500">© {YEAR} {appName}</p>
        </form>
      </div>
    </div>
  );
}

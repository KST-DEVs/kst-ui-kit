import { useState, type FormEvent, type ReactNode } from "react";

const YEAR = new Date().getFullYear();

export interface RecoverPasswordPageProps {
  logo: ReactNode;
  appName?: string;
  /** Se llama con el correo ingresado */
  onSubmit: (email: string) => void | Promise<void>;
  /** Volver a la pantalla de inicio de sesión */
  onBack: () => void;
  /** Muestra el botón cargando y bloquea el formulario */
  loading?: boolean;
  /** Mensaje de error (ej. "No encontramos una cuenta con ese correo") */
  error?: string;
  /** Cuando es true muestra la confirmación de envío */
  sent?: boolean;
  /** Correo al que se envió (para mostrarlo en la confirmación) */
  sentTo?: string;
}

/*
 ┌───────────────────────────┬──────────────────────────────┐
 │          (marca)          │   Recuperar contraseña       │
 │                           │   Escribe tu correo…         │
 │                           │   Correo [________________]   │
 │                           │   [    Enviar enlace    ]    │
 │                           │   ← Volver a iniciar sesión  │
 └───────────────────────────┴──────────────────────────────┘

 Confirmación:
   (✓) Revisa tu correo
   Te enviamos un enlace para restablecer tu contraseña a correo@...
   [ Volver a iniciar sesión ]
*/
export function RecoverPasswordPage({
  logo,
  appName = "KST-DEVs",
  onSubmit,
  onBack,
  loading = false,
  error,
  sent = false,
  sentTo,
}: RecoverPasswordPageProps) {
  const [email, setEmail] = useState("");

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (loading) return;
    onSubmit(email.trim());
  };

  const input =
    "h-12 w-full rounded-lg border border-neutral-800 bg-neutral-900 px-4 text-sm text-neutral-100 placeholder:text-neutral-500 focus:border-red-700 focus:outline-none focus:ring-2 focus:ring-red-900/40 disabled:opacity-50";

  return (
    <div className="flex min-h-screen bg-page text-neutral-100">
      {/* ===== PANEL DE MARCA (solo pantallas grandes) ===== */}
      <div className="relative hidden flex-1 flex-col items-center justify-center gap-5 overflow-hidden border-r border-neutral-800 bg-neutral-950 lg:flex">
        <div className="pointer-events-none absolute h-[28rem] w-[28rem] rounded-full bg-red-900/20 blur-3xl" />
        <div className="kst-logo-surface relative flex h-48 w-48 items-center justify-center">{logo}</div>
        <p className="relative text-center text-neutral-500">Equipo de desarrollo de software</p>
      </div>

      {/* ===== CONTENIDO ===== */}
      <div className="relative flex flex-1 items-center justify-center p-6">
        <button
          type="button"
          onClick={onBack}
          className="absolute left-6 top-6 text-sm text-neutral-500 hover:text-neutral-100"
        >
          ← Volver a iniciar sesión
        </button>

        <div className="w-full max-w-sm space-y-6">
          {/* Logo pequeño en móvil */}
          <div className="flex justify-center lg:hidden">
            <div className="kst-logo-surface flex h-24 w-24 items-center justify-center">{logo}</div>
          </div>

          {sent ? (
            <div className="space-y-6 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-500/15 text-green-800 dark:text-green-400">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-8 w-8" aria-hidden="true">
                  <path d="M22 2 11 13" />
                  <path d="M22 2 15 22 11 13 2 9z" />
                </svg>
              </div>
              <div>
                <h1 className="text-2xl font-semibold">Revisa tu correo</h1>
                <p className="mt-2 text-sm leading-relaxed text-neutral-400">
                  Te enviamos un enlace para restablecer tu contraseña
                  {sentTo ? (
                    <>
                      {" "}a <span className="font-medium text-neutral-200">{sentTo}</span>
                    </>
                  ) : (
                    ""
                  )}
                  . Si no lo ves, revisa la carpeta de spam.
                </p>
              </div>
              <button
                type="button"
                onClick={onBack}
                className="flex h-12 w-full items-center justify-center rounded-lg bg-red-700 text-sm font-semibold text-white transition-colors hover:bg-red-600"
              >
                Volver a iniciar sesión
              </button>
              <p className="text-xs text-neutral-500">
                ¿No te llegó?{" "}
                <button type="button" onClick={() => onSubmit(sentTo ?? email)} className="text-red-700 hover:text-red-800 dark:text-red-400 dark:hover:text-red-300">
                  Reenviar enlace
                </button>
              </p>
            </div>
          ) : (
            <form onSubmit={submit} className="space-y-6" noValidate>
              <div className="text-center">
                <h1 className="text-2xl font-semibold">Recuperar contraseña</h1>
                <p className="mt-1 text-sm text-neutral-500">
                  Escribe tu correo y te enviaremos un enlace para restablecerla
                </p>
              </div>

              {error && (
                <div role="alert" className="flex items-start gap-3 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-700 dark:text-red-300">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true">
                    <circle cx="12" cy="12" r="9" />
                    <path d="M12 8v5M12 16h.01" />
                  </svg>
                  {error}
                </div>
              )}

              <label className="block space-y-1.5">
                <span className="text-sm text-neutral-400">Correo</span>
                <input
                  type="email"
                  autoComplete="email"
                  autoFocus
                  required
                  disabled={loading}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="usuario@empresa.com"
                  className={input}
                />
              </label>

              <button
                type="submit"
                disabled={loading || !email.trim()}
                className="flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-red-700 text-sm font-semibold text-white transition-colors hover:bg-red-600 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {loading && (
                  <svg viewBox="0 0 24 24" className="h-4 w-4 animate-spin" fill="none" aria-hidden="true">
                    <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity="0.3" strokeWidth="3" />
                    <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
                  </svg>
                )}
                {loading ? "Enviando…" : "Enviar enlace"}
              </button>

              <p className="text-center text-sm">
                <button type="button" onClick={onBack} className="text-neutral-400 hover:text-neutral-100">
                  ← Volver a iniciar sesión
                </button>
              </p>
            </form>
          )}

          <p className="text-center text-xs text-neutral-500">© {YEAR} {appName}</p>
        </div>
      </div>
    </div>
  );
}

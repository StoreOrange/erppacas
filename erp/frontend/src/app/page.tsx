"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import { loginRequest } from "@/lib/api";
import { getAccessToken, saveTokens } from "@/lib/auth";

// Esta pantalla es el punto de entrada visual del sistema.
// Se encarga de pedir credenciales, abrir sesion y redirigir al home.
export default function LoginPage() {
  const router = useRouter();
  // Estado local del formulario y del feedback visual.
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Si ya existe un token guardado, evitamos mostrar el login otra vez
  // y mandamos al usuario directamente al home.
  useEffect(() => {
    if (getAccessToken()) {
      router.replace("/home");
    }
  }, [router]);

  // Este bloque orquesta el login completo:
  // evita el submit tradicional, llama a la API, guarda tokens y navega.
  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    setError("");

    try {
      const tokens = await loginRequest({ username, password });
      saveTokens(tokens);
      router.replace("/home");
    } catch (submitError) {
      const message =
        submitError instanceof Error
          ? submitError.message
          : "No se pudo iniciar sesion.";
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  // La composicion visual del login tiene dos zonas:
  // un panel visual de marca y el formulario real de acceso.
  return (
    <main className="login-stage min-h-screen px-2 py-2 text-[var(--ink)] sm:px-3 sm:py-3 md:px-4 md:py-4">
      <section className="grid min-h-[calc(100vh-1rem)] w-full overflow-hidden rounded-[28px] border border-white/70 bg-[var(--glass)] login-shell backdrop-blur lg:min-h-[calc(100vh-2rem)] lg:grid-cols-[1.08fr_0.92fr] lg:rounded-[34px]">
        <aside className="login-visual relative hidden min-h-[720px] overflow-hidden p-8 text-white lg:flex lg:flex-col lg:justify-between xl:p-10">
          <div className="relative z-10 max-w-lg">
            <p className="text-xs font-semibold uppercase tracking-[0.38em] text-violet-100/90">
              ERP System
            </p>
            <h1 className="font-display mt-6 text-6xl leading-[0.92] font-semibold tracking-tight">
              Un acceso elegante y listo para crecer.
            </h1>
            <p className="mt-6 max-w-md text-sm leading-8 text-violet-50/88">
              Este panel lateral ya esta preparado para una imagen corporativa de
              fondo. Cuando quieras usarla, solo define la variable
              <code className="mx-1 rounded bg-white/10 px-2 py-1 font-mono text-[12px]">
                --login-visual-image
              </code>
              con una URL local en los estilos globales.
            </p>
          </div>

          <div className="relative z-10 grid gap-4">
            <Feature
              title="Responsive"
              text="El acceso se adapta desde movil hasta escritorio sin romper la composicion."
            />
            <Feature
              title="Autenticacion real"
              text="La sesion se abre contra Django y conserva el token del usuario."
            />
          </div>
        </aside>

        <section className="flex items-center justify-center px-4 py-6 sm:px-6 md:px-8 lg:px-10 xl:px-14">
          <form
            className="w-full max-w-[42rem] rounded-[26px] border border-[var(--line)] bg-[rgba(255,255,255,0.84)] p-6 shadow-[0_24px_60px_rgba(66,35,102,0.08)] backdrop-blur sm:p-7 md:p-8 xl:p-10"
            onSubmit={handleSubmit}
          >
            <div className="mb-8">
              <p className="text-xs font-semibold uppercase tracking-[0.34em] text-[var(--accent)]">
                Acceso seguro
              </p>
              <h2 className="font-display mt-4 text-5xl leading-[0.95] font-semibold tracking-tight text-[var(--ink)]">
                Iniciar sesion
              </h2>
              <p className="mt-4 max-w-lg text-sm leading-7 text-[var(--muted)]">
                Ingresa tus credenciales para acceder al sistema. La informacion de
                acceso ya no se muestra en pantalla y el diseno queda listo para una
                identidad mas corporativa.
              </p>
            </div>

            <div className="grid gap-5">
              <label className="block">
                <span className="mb-2 block text-sm font-medium text-[var(--ink)]">
                  Usuario
                </span>
                <input
                  autoComplete="username"
                  className="input-elegant w-full rounded-[22px] border border-[var(--line)] bg-[var(--surface)] px-4 py-3.5 text-[15px] outline-none"
                  onChange={(event) => setUsername(event.target.value)}
                  placeholder="Tu usuario"
                  value={username}
                />
              </label>

              <label className="block">
                <span className="mb-2 block text-sm font-medium text-[var(--ink)]">
                  Contrasena
                </span>
                <input
                  autoComplete="current-password"
                  className="input-elegant w-full rounded-[22px] border border-[var(--line)] bg-[var(--surface)] px-4 py-3.5 text-[15px] outline-none"
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Tu contrasena"
                  type="password"
                  value={password}
                />
              </label>
            </div>

            {error ? (
              <div className="mt-5 rounded-[22px] border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {error}
              </div>
            ) : null}

            <button
              className="button-elegant mt-6 w-full rounded-[22px] bg-[linear-gradient(135deg,_var(--accent-deep),_var(--accent))] px-5 py-3.5 text-sm font-semibold tracking-[0.08em] text-white disabled:cursor-not-allowed disabled:opacity-70"
              disabled={loading}
              type="submit"
            >
              {loading ? "Validando acceso..." : "Entrar"}
            </button>

            <div className="mt-6 rounded-[22px] border border-[var(--line)] bg-[var(--accent-soft)]/45 px-4 py-4 text-sm leading-7 text-[var(--muted)]">
              <p className="font-medium text-[var(--ink)]">
                Login premium listo para personalizar
              </p>
              <p className="mt-1">
                Puedes incorporar una imagen de fondo en el panel lateral sin cambiar
                la estructura del login.
              </p>
            </div>
          </form>
        </section>
      </section>
    </main>
  );
}

// Este bloque es un componente pequeño reutilizable para mostrar
// beneficios o mensajes cortos dentro del panel visual del login.
function Feature({ title, text }: { title: string; text: string }) {
  return (
    <div className="rounded-[22px] border border-white/15 bg-white/10 px-4 py-4 backdrop-blur">
      <p className="text-sm font-semibold text-white">{title}</p>
      <p className="mt-2 text-sm leading-6 text-violet-50/84">{text}</p>
    </div>
  );
}

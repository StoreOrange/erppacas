"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { DashboardSidebar } from "@/components/dashboard-sidebar";
import { fetchCurrentUser, type CurrentUser } from "@/lib/api";
import { clearTokens, getAccessToken } from "@/lib/auth";

// Esta pantalla es el home inicial del sistema.
// Funciona como panel base mientras construimos modulos reales.
export default function HomePage() {
  const router = useRouter();
  // Guardamos aqui la sesion actual y el estado de carga/errores.
  const [user, setUser] = useState<CurrentUser | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  // Este efecto protege la ruta:
  // si no hay token, el usuario vuelve al login;
  // si si hay token, consultamos al backend quien es el usuario actual.
  useEffect(() => {
    const accessToken = getAccessToken();

    if (!accessToken) {
      router.replace("/");
      return;
    }

    const loadUser = async () => {
      try {
        const currentUser = await fetchCurrentUser(accessToken);
        setUser(currentUser);
      } catch {
        clearTokens();
        setError("Tu sesion expiro. Vuelve a iniciar sesion.");
        router.replace("/");
      } finally {
        setLoading(false);
      }
    };

    void loadUser();
  }, [router]);

  // Cerrar sesion significa limpiar tokens y volver al login.
  const handleLogout = () => {
    clearTokens();
    router.replace("/");
  };

  // Mientras el backend responde, mostramos un estado simple de carga.
  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[var(--surface)] px-6">
        <div className="rounded-3xl border border-[var(--line)] bg-white px-8 py-6 text-sm text-[var(--muted)] shadow-[0_20px_60px_rgba(15,23,42,0.08)]">
          Cargando panel inicial...
        </div>
      </main>
    );
  }

  // El home esta organizado en dos grandes capas:
  // sidebar lateral y area principal de contenido.
  return (
    <main className="dashboard-stage min-h-screen p-2 text-[var(--ink)] sm:p-3 md:p-4">
      {!sidebarOpen ? (
        <button
          aria-label="Mostrar barra lateral"
          className="fixed left-4 top-4 z-30 flex h-11 w-11 items-center justify-center rounded-full border border-white/70 bg-white/88 text-[var(--accent-deep)] shadow-[0_16px_32px_rgba(76,33,116,0.16)] transition hover:bg-white lg:hidden"
          onClick={() => setSidebarOpen(true)}
          type="button"
        >
          ≡
        </button>
      ) : null}

      <section
        className={`dashboard-shell grid min-h-[calc(100vh-1rem)] w-full overflow-hidden rounded-[28px] border border-white/70 backdrop-blur lg:min-h-[calc(100vh-2rem)] lg:rounded-[34px] ${
          sidebarCollapsed
            ? "lg:grid-cols-[92px_1fr]"
            : "lg:grid-cols-[300px_1fr] xl:grid-cols-[320px_1fr]"
        }`}
      >
        <DashboardSidebar
          currentPath="/home"
          isOpen={sidebarOpen}
          isCollapsed={sidebarCollapsed}
          onClose={() => setSidebarOpen(false)}
          onToggleCollapse={() => setSidebarCollapsed((value) => !value)}
          onLogout={handleLogout}
          user={user}
        />

        <section className="flex min-w-0 flex-col px-3 py-3 sm:px-4 sm:py-4 md:px-5 md:py-5 xl:px-6 xl:py-6">
          <header className="dashboard-card rounded-[24px] border border-white/70 bg-[rgba(255,255,255,0.84)] px-5 py-6 backdrop-blur md:px-7 lg:rounded-[28px]">
            <div className="flex flex-col gap-5 xl:flex-row xl:items-end xl:justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.28em] text-[var(--accent)]">
                  Home
                </p>
                <h2 className="font-display mt-3 text-[2.9rem] leading-[0.98] font-semibold tracking-tight">
                  Un inicio mas claro y comodo
                </h2>
                <p className="mt-3 max-w-2xl text-sm leading-7 text-[var(--muted)]">
                  Reorganicé esta pantalla para que tenga mas aire, mejor lectura y
                  una jerarquia visual mas tranquila. Desde aqui seguiremos
                  construyendo el dashboard del ERP.
                </p>
              </div>
              <div className="max-w-sm rounded-[22px] border border-[var(--line)] bg-[var(--accent-soft)]/48 px-4 py-4 text-sm text-[var(--muted)]">
                <p className="font-medium text-[var(--ink)]">Estado del proyecto</p>
                <p className="mt-1 leading-7">
                  Base visual lista para empezar los modulos reales del sistema.
                </p>
              </div>
            </div>
          </header>

          {error ? (
            <div className="mt-5 rounded-[22px] border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          ) : null}

          <section className="mt-6 grid gap-6 2xl:grid-cols-[1.22fr_0.78fr]">
            <article className="dashboard-card rounded-[24px] border border-white/70 bg-[rgba(255,255,255,0.88)] p-5 backdrop-blur sm:p-6 md:p-7 lg:rounded-[28px]">
              <div className="flex flex-col gap-3 border-b border-[var(--line)] pb-6">
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[var(--muted)]">
                  Resumen inicial
                </p>
                <h3 className="font-display text-[2.4rem] font-semibold tracking-tight">
                  Vista principal
                </h3>
                <p className="max-w-xl text-sm leading-7 text-[var(--muted)]">
                  Este bloque central conserva solo lo necesario. Menos ruido, mejor
                  lectura y mas espacio para incorporar widgets reales despues.
                </p>
              </div>

              <div className="mt-7 grid gap-4 md:grid-cols-3">
                <InfoCard label="Usuario" value={user?.username ?? "-"} />
                <InfoCard label="Correo" value={user?.email ?? "-"} />
                <InfoCard
                  label="Roles"
                  value={user?.roles.length ? user.roles.join(", ") : "Sin roles"}
                />
              </div>

              <section className="mt-7 grid gap-4 lg:grid-cols-2">
                <SoftPanel
                  title="Siguiente fase"
                  text="Conectar este layout a un sidebar funcional y empezar el modulo de usuarios."
                />
                <SoftPanel
                  title="Objetivo inmediato"
                  text="Mantener una experiencia simple, clara y agradable mientras crece el ERP."
                />
              </section>

              <div className="mt-6">
                <Link
                  className="inline-flex rounded-full bg-[var(--accent)] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[var(--accent-deep)]"
                  href="/datos/usuarios"
                >
                  Ir a Datos / Usuarios
                </Link>
              </div>
            </article>

            <aside className="grid gap-5 2xl:max-w-none">
              <section className="dashboard-card rounded-[24px] border border-white/70 bg-[linear-gradient(180deg,_rgba(255,255,255,0.92),_rgba(246,240,252,0.98))] p-5 sm:p-6 lg:rounded-[28px]">
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[var(--accent)]">
                  Usuario activo
                </p>
                <h3 className="mt-3 text-[1.9rem] font-semibold tracking-tight text-[var(--ink)]">
                  {user?.profile
                    ? `${user.profile.first_name} ${user.profile.last_name}`
                    : user?.username}
                </h3>
                <p className="mt-3 text-sm leading-7 text-[var(--muted)]">
                  Informacion esencial del usuario autenticado, presentada de forma
                  mas calmada y facil de leer.
                </p>

                <dl className="mt-6 space-y-3 text-sm">
                  <MetaItem label="Estado" value={user?.is_active ? "Activo" : "Inactivo"} />
                  <MetaItem
                    label="Tipo"
                    value={user?.is_superuser ? "Administrador" : "Usuario"}
                  />
                  <MetaItem label="Vista" value="Home inicial" />
                </dl>
              </section>

              <section className="dashboard-card rounded-[24px] border border-[var(--line)] bg-[rgba(255,255,255,0.9)] p-5 sm:p-6 lg:rounded-[28px]">
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[var(--accent)]">
                  Roadmap corto
                </p>
                <ul className="mt-5 space-y-4 text-sm leading-7 text-[var(--muted)]">
                  <li className="rounded-[18px] border border-[var(--line)] bg-[var(--surface)] px-4 py-3">
                    Crear el sidebar definitivo del sistema
                  </li>
                  <li className="rounded-[18px] border border-[var(--line)] bg-[var(--surface)] px-4 py-3">
                    Construir el modulo de usuarios
                  </li>
                  <li className="rounded-[18px] border border-[var(--line)] bg-[var(--surface)] px-4 py-3">
                    Agregar roles y permisos visibles
                  </li>
                  <li className="rounded-[18px] border border-[var(--line)] bg-[var(--surface)] px-4 py-3">
                    Diseñar el dashboard real del ERP
                  </li>
                </ul>
              </section>
            </aside>
          </section>
        </section>
      </section>
    </main>
  );
}

// Tarjeta simple para resumir informacion del usuario autenticado.
function InfoCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-[22px] border border-[var(--line)] bg-[var(--surface)] px-4 py-4">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--muted)]">
        {label}
      </p>
      <p className="mt-3 text-sm font-medium text-[var(--ink)]">{value}</p>
    </div>
  );
}

// Pieza reutilizable para mostrar metadatos en formato etiqueta/valor.
function MetaItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-[18px] border border-white/40 bg-white/55 px-4 py-3">
      <dt className="text-[var(--muted)]">{label}</dt>
      <dd className="font-medium text-[var(--ink)]">{value}</dd>
    </div>
  );
}

// Panel secundario reutilizable para mensajes cortos dentro del home.
function SoftPanel({ title, text }: { title: string; text: string }) {
  return (
    <div className="rounded-[22px] border border-[var(--line)] bg-[var(--surface)] px-5 py-5">
      <p className="text-sm font-semibold text-[var(--ink)]">{title}</p>
      <p className="mt-2 text-sm leading-7 text-[var(--muted)]">{text}</p>
    </div>
  );
}

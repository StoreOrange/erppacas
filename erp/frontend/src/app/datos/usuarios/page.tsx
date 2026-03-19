"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import { DashboardSidebar } from "@/components/dashboard-sidebar";
import {
  createUserRequest,
  fetchCurrentUser,
  listRolesRequest,
  listUsersRequest,
  toggleUserStatusRequest,
  type CurrentUser,
  type RoleOption,
  type UserFormPayload,
  updateUserRequest,
} from "@/lib/api";
import { clearTokens, getAccessToken } from "@/lib/auth";

const initialForm: UserFormPayload = {
  username: "",
  email: "",
  password: "",
  is_active: true,
  role_names: [],
  profile: {
    first_name: "",
    last_name: "",
    phone: "",
    address: "",
  },
};

// Primer modulo real del ERP: Datos > Usuarios.
export default function UsersPage() {
  const router = useRouter();
  const [currentUser, setCurrentUser] = useState<CurrentUser | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [users, setUsers] = useState<CurrentUser[]>([]);
  const [roles, setRoles] = useState<RoleOption[]>([]);
  const [form, setForm] = useState<UserFormPayload>(initialForm);
  const [editingUserId, setEditingUserId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const accessToken = getAccessToken();
    if (!accessToken) {
      router.replace("/");
      return;
    }

    const loadData = async () => {
      try {
        const [me, userList, roleList] = await Promise.all([
          fetchCurrentUser(accessToken),
          listUsersRequest(accessToken),
          listRolesRequest(accessToken),
        ]);
        setCurrentUser(me);
        setUsers(userList);
        setRoles(roleList);
      } catch {
        clearTokens();
        router.replace("/");
      } finally {
        setLoading(false);
      }
    };

    void loadData();
  }, [router]);

  const accessToken = getAccessToken();

  const reloadUsers = async () => {
    if (!accessToken) return;
    const userList = await listUsersRequest(accessToken);
    setUsers(userList);
  };

  const handleLogout = () => {
    clearTokens();
    router.replace("/");
  };

  const resetForm = () => {
    setForm(initialForm);
    setEditingUserId(null);
    setError("");
  };

  const handleRoleToggle = (roleName: string) => {
    setForm((current) => {
      const exists = current.role_names.includes(roleName);
      return {
        ...current,
        role_names: exists
          ? current.role_names.filter((name) => name !== roleName)
          : [...current.role_names, roleName],
      };
    });
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!accessToken) return;

    setSaving(true);
    setError("");

    try {
      if (editingUserId) {
        await updateUserRequest(accessToken, editingUserId, form);
      } else {
        await createUserRequest(accessToken, form);
      }
      await reloadUsers();
      resetForm();
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "No se pudo guardar el usuario.",
      );
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (user: CurrentUser) => {
    setEditingUserId(user.id);
    setForm({
      username: user.username,
      email: user.email,
      password: "",
      is_active: user.is_active,
      role_names: user.roles,
      profile: {
        first_name: user.profile?.first_name ?? "",
        last_name: user.profile?.last_name ?? "",
        phone: user.profile?.phone ?? "",
        address: user.profile?.address ?? "",
      },
    });
  };

  const handleToggleStatus = async (user: CurrentUser) => {
    if (!accessToken) return;

    try {
      await toggleUserStatusRequest(accessToken, user.id, !user.is_active);
      await reloadUsers();
      if (editingUserId === user.id) {
        setForm((current) => ({ ...current, is_active: !user.is_active }));
      }
    } catch (toggleError) {
      setError(
        toggleError instanceof Error
          ? toggleError.message
          : "No se pudo actualizar el estado.",
      );
    }
  };

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[var(--surface)] px-6">
        <div className="rounded-3xl border border-[var(--line)] bg-white px-8 py-6 text-sm text-[var(--muted)] shadow-[0_20px_60px_rgba(15,23,42,0.08)]">
          Cargando modulo de usuarios...
        </div>
      </main>
    );
  }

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
          currentPath="/datos/usuarios"
          isOpen={sidebarOpen}
          isCollapsed={sidebarCollapsed}
          onClose={() => setSidebarOpen(false)}
          onToggleCollapse={() => setSidebarCollapsed((value) => !value)}
          onLogout={handleLogout}
          user={currentUser}
        />

        <section className="flex min-w-0 flex-col px-3 py-3 sm:px-4 sm:py-4 md:px-5 md:py-5 xl:px-6 xl:py-6">
          <header className="dashboard-card rounded-[24px] border border-white/70 bg-[rgba(255,255,255,0.84)] px-5 py-6 backdrop-blur md:px-7 lg:rounded-[28px]">
            <div className="flex flex-col gap-5 xl:flex-row xl:items-end xl:justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.28em] text-[var(--accent)]">
                  Datos / Usuarios
                </p>
                <h2 className="font-display mt-3 text-[2.8rem] leading-[0.98] font-semibold tracking-tight">
                  Gestion de usuarios
                </h2>
                <p className="mt-3 max-w-2xl text-sm leading-7 text-[var(--muted)]">
                  Desde aqui ya puedes crear, editar y desactivar usuarios del
                  sistema.
                </p>
              </div>
              <div className="max-w-sm rounded-[22px] border border-[var(--line)] bg-[var(--accent-soft)]/48 px-4 py-4 text-sm text-[var(--muted)]">
                <p className="font-medium text-[var(--ink)]">Roles disponibles</p>
                <p className="mt-1 leading-7">
                  {roles.map((role) => role.label).join(", ")}
                </p>
              </div>
            </div>
          </header>

          {error ? (
            <div className="mt-5 rounded-[22px] border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          ) : null}

          <section className="mt-6 grid gap-6 xl:grid-cols-[1.18fr_0.82fr]">
            <article className="dashboard-card rounded-[24px] border border-white/70 bg-[rgba(255,255,255,0.88)] p-5 backdrop-blur sm:p-6 md:p-7 lg:rounded-[28px]">
              <div className="flex flex-col gap-3 border-b border-[var(--line)] pb-6">
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[var(--muted)]">
                  Lista actual
                </p>
                <h3 className="font-display text-[2.2rem] font-semibold tracking-tight">
                  Usuarios registrados
                </h3>
              </div>

              <div className="mt-6 grid gap-4">
                {users.map((user) => (
                  <div
                    className="rounded-[22px] border border-[var(--line)] bg-[var(--surface)] px-5 py-5"
                    key={user.id}
                  >
                    <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                      <div className="min-w-0">
                        <p className="text-base font-semibold text-[var(--ink)]">
                          {user.profile
                            ? `${user.profile.first_name} ${user.profile.last_name}`
                            : user.username}
                        </p>
                        <p className="mt-1 text-sm text-[var(--muted)]">
                          {user.username} · {user.email}
                        </p>
                        <p className="mt-2 text-sm text-[var(--muted)]">
                          Roles: {user.roles.length ? user.roles.join(", ") : "Sin roles"}
                        </p>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        <span
                          className={`rounded-full px-3 py-2 text-xs font-semibold ${
                            user.is_active
                              ? "bg-emerald-100 text-emerald-700"
                              : "bg-slate-200 text-slate-700"
                          }`}
                        >
                          {user.is_active ? "Activo" : "Inactivo"}
                        </span>
                        <button
                          className="rounded-full border border-[var(--line)] px-4 py-2 text-sm font-medium text-[var(--ink)] transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
                          onClick={() => handleEdit(user)}
                          type="button"
                        >
                          Editar
                        </button>
                        <button
                          className="rounded-full border border-[var(--line)] px-4 py-2 text-sm font-medium text-[var(--ink)] transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
                          onClick={() => handleToggleStatus(user)}
                          type="button"
                        >
                          {user.is_active ? "Desactivar" : "Activar"}
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </article>

            <aside className="grid gap-5">
              <section className="dashboard-card rounded-[24px] border border-white/70 bg-[linear-gradient(180deg,_rgba(255,255,255,0.92),_rgba(246,240,252,0.98))] p-5 sm:p-6 lg:rounded-[28px]">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[var(--accent)]">
                      Formulario
                    </p>
                    <h3 className="mt-2 text-[1.9rem] font-semibold tracking-tight text-[var(--ink)]">
                      {editingUserId ? "Editar usuario" : "Nuevo usuario"}
                    </h3>
                  </div>
                  {editingUserId ? (
                    <button
                      className="rounded-full border border-[var(--line)] px-4 py-2 text-sm font-medium text-[var(--ink)] transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
                      onClick={resetForm}
                      type="button"
                    >
                      Limpiar
                    </button>
                  ) : null}
                </div>

                <form className="mt-5 grid gap-4" onSubmit={handleSubmit}>
                  <Field
                    label="Usuario"
                    onChange={(value) =>
                      setForm((current) => ({ ...current, username: value }))
                    }
                    value={form.username}
                  />
                  <Field
                    label="Correo"
                    onChange={(value) =>
                      setForm((current) => ({ ...current, email: value }))
                    }
                    type="email"
                    value={form.email}
                  />
                  <Field
                    label={editingUserId ? "Nueva contrasena (opcional)" : "Contrasena"}
                    onChange={(value) =>
                      setForm((current) => ({ ...current, password: value }))
                    }
                    type="password"
                    value={form.password}
                  />
                  <Field
                    label="Nombres"
                    onChange={(value) =>
                      setForm((current) => ({
                        ...current,
                        profile: { ...current.profile, first_name: value },
                      }))
                    }
                    value={form.profile.first_name}
                  />
                  <Field
                    label="Apellidos"
                    onChange={(value) =>
                      setForm((current) => ({
                        ...current,
                        profile: { ...current.profile, last_name: value },
                      }))
                    }
                    value={form.profile.last_name}
                  />
                  <Field
                    label="Telefono"
                    onChange={(value) =>
                      setForm((current) => ({
                        ...current,
                        profile: { ...current.profile, phone: value },
                      }))
                    }
                    value={form.profile.phone}
                  />
                  <Field
                    label="Direccion"
                    onChange={(value) =>
                      setForm((current) => ({
                        ...current,
                        profile: { ...current.profile, address: value },
                      }))
                    }
                    value={form.profile.address}
                  />

                  <div className="rounded-[22px] border border-[var(--line)] bg-[var(--surface)] px-4 py-4">
                    <p className="text-sm font-semibold text-[var(--ink)]">Roles</p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {roles.map((role) => {
                        const selected = form.role_names.includes(role.name);
                        return (
                          <button
                            className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                              selected
                                ? "bg-[var(--accent)] text-white"
                                : "border border-[var(--line)] bg-white text-[var(--ink)]"
                            }`}
                            key={role.name}
                            onClick={() => handleRoleToggle(role.name)}
                            type="button"
                          >
                            {role.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <label className="flex items-center gap-3 rounded-[22px] border border-[var(--line)] bg-[var(--surface)] px-4 py-4 text-sm text-[var(--ink)]">
                    <input
                      checked={form.is_active}
                      onChange={(event) =>
                        setForm((current) => ({
                          ...current,
                          is_active: event.target.checked,
                        }))
                      }
                      type="checkbox"
                    />
                    Usuario activo
                  </label>

                  <button
                    className="button-elegant w-full rounded-[22px] bg-[linear-gradient(135deg,_var(--accent-deep),_var(--accent))] px-5 py-3.5 text-sm font-semibold tracking-[0.08em] text-white disabled:cursor-not-allowed disabled:opacity-70"
                    disabled={saving}
                    type="submit"
                  >
                    {saving
                      ? "Guardando..."
                      : editingUserId
                        ? "Actualizar usuario"
                        : "Crear usuario"}
                  </button>
                </form>
              </section>
            </aside>
          </section>
        </section>
      </section>
    </main>
  );
}

function Field({
  label,
  value,
  onChange,
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
}) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-medium text-[var(--ink)]">
        {label}
      </span>
      <input
        className="input-elegant w-full rounded-[22px] border border-[var(--line)] bg-[var(--surface)] px-4 py-3 text-[15px] outline-none"
        onChange={(event) => onChange(event.target.value)}
        type={type}
        value={value}
      />
    </label>
  );
}

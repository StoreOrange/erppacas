"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";

import type { CurrentUser } from "@/lib/api";

type DashboardSidebarProps = {
  currentPath: "/home" | "/datos/usuarios";
  isOpen: boolean;
  isCollapsed: boolean;
  onClose: () => void;
  onToggleCollapse: () => void;
  onLogout: () => void;
  user: CurrentUser | null;
};

// Sidebar base del ERP. Agrupa modulos grandes y sus subopciones.
export function DashboardSidebar({
  currentPath,
  isOpen,
  isCollapsed,
  onClose,
  onToggleCollapse,
  onLogout,
  user,
}: DashboardSidebarProps) {
  const [isDataOpen, setIsDataOpen] = useState(currentPath.startsWith("/datos"));
  const isDataExpanded = isCollapsed
    ? isDataOpen
    : isDataOpen || currentPath.startsWith("/datos");

  return (
    <>
      {isOpen ? (
        <button
          aria-label="Cerrar menu"
          className="fixed inset-0 z-30 bg-[rgba(20,12,31,0.34)] backdrop-blur-[2px] lg:hidden"
          onClick={onClose}
          type="button"
        />
      ) : null}

      <aside
        className={`dashboard-sidebar fixed inset-y-2 left-2 z-40 flex flex-col justify-between gap-6 rounded-[28px] py-4.5 text-white transition-[transform,width,padding] duration-300 md:left-3 md:inset-y-3 md:py-5 lg:static lg:inset-auto lg:rounded-none ${
          isOpen ? "translate-x-0" : "-translate-x-[120%] lg:translate-x-0"
        } ${
          isCollapsed
            ? "w-[5.25rem] px-2.5 md:px-3"
            : "w-[15.4rem] px-3.5 md:px-4 xl:w-[16.4rem] xl:px-4.5"
        }`}
      >
        <div>
          <div className="flex items-start justify-between gap-3">
            <div>
              <p
              className={`text-xs font-semibold uppercase text-violet-50/82 transition-all ${
                  isCollapsed ? "tracking-[0.16em]" : "tracking-[0.32em]"
                }`}
              >
                {isCollapsed ? "ERP" : "ERP System"}
              </p>
              <h1
                className={`font-display mt-3.5 font-semibold tracking-tight text-white transition-all ${
                  isCollapsed
                    ? "text-[1.35rem] leading-none"
                    : "text-[2rem] leading-[1]"
                }`}
              >
                {isCollapsed ? "EP" : "Panel base"}
              </h1>
            </div>
            <button
              aria-label={
                isCollapsed ? "Expandir barra lateral" : "Contraer barra lateral"
              }
              className="rounded-full border border-white/10 bg-white/8 px-2.5 py-1.5 text-[11px] text-white transition hover:bg-white/14"
              onClick={onToggleCollapse}
              title={isCollapsed ? "Expandir menu" : "Contraer menu"}
              type="button"
            >
              {isCollapsed ? ">>" : "<< "}
            </button>
          </div>

          {!isCollapsed ? (
            <p className="mt-3.5 max-w-xs text-[13px] leading-6 text-violet-50/72">
              Navegacion principal del sistema. Desde aqui iremos agrupando
              modulos grandes y sus subopciones internas.
            </p>
          ) : null}

          <nav className="mt-6 space-y-2.5">
            <div className="space-y-1.5">
              <SidebarLink
                active={currentPath === "/home"}
                href="/home"
                icon={<HomeIcon />}
                isCollapsed={isCollapsed}
                label="Inicio"
              />
            </div>

            <SidebarGroup
              icon={<FolderIcon />}
              isCollapsed={isCollapsed}
              isOpen={isDataExpanded}
              label="Datos"
              onToggle={() => setIsDataOpen((value) => !value)}
            >
              <SidebarLink
                active={currentPath === "/datos/usuarios"}
                href="/datos/usuarios"
                icon={<UsersIcon />}
                isCollapsed={false}
                label="Usuarios"
              />
              <SidebarGhost
                icon={<ShieldIcon />}
                isCollapsed={false}
                label="Roles"
              />
            </SidebarGroup>

            <div className="space-y-1.5">
              <SidebarGhost
                icon={<CartIcon />}
                isCollapsed={isCollapsed}
                label="Ventas"
              />
              <SidebarGhost
                icon={<BoxesIcon />}
                isCollapsed={isCollapsed}
                label="Inventario"
              />
              <SidebarGhost
                icon={<ChartIcon />}
                isCollapsed={isCollapsed}
                label="Reportes"
              />
            </div>
          </nav>
        </div>

        <div className="rounded-[20px] border border-white/10 bg-white/7 p-3 backdrop-blur">
          {!isCollapsed ? (
            <>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-violet-50/72">
                Sesion actual
              </p>
              <p className="mt-2.5 text-[15px] font-semibold text-white">
                {user?.profile
                  ? `${user.profile.first_name} ${user.profile.last_name}`
                  : user?.username}
              </p>
              <p className="mt-1 text-[13px] text-violet-50/68">{user?.email}</p>
            </>
          ) : (
            <div className="flex justify-center">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-white/14 text-[12px] font-semibold text-white">
                {user?.username?.slice(0, 2).toUpperCase() ?? "US"}
              </div>
            </div>
          )}
          <button
            className={`mt-3.5 rounded-[15px] border border-white/10 bg-white/8 text-[13px] font-semibold text-white transition hover:bg-white/14 ${
              isCollapsed ? "w-full px-2 py-2" : "w-full px-3 py-2"
            }`}
            onClick={onLogout}
            type="button"
          >
            {isCollapsed ? "OUT" : "Cerrar sesion"}
          </button>
        </div>
      </aside>
    </>
  );
}

function SidebarLink({
  href,
  icon,
  isCollapsed,
  label,
  active,
}: {
  href: string;
  icon: ReactNode;
  isCollapsed: boolean;
  label: string;
  active: boolean;
}) {
  return (
    <Link
      className={`flex w-full items-center rounded-[16px] text-left text-[13px] font-medium transition ${
        active
          ? "bg-white/96 text-[var(--accent-deep)] shadow-[0_14px_28px_rgba(33,22,50,0.12)]"
          : "bg-white/5 text-violet-50/74 hover:bg-white/10 hover:text-white"
      } ${isCollapsed ? "justify-center px-1.5 py-2" : "gap-2.5 px-3 py-2"}`}
      href={href}
      title={isCollapsed ? label : undefined}
    >
      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white/10 text-white">
        {icon}
      </span>
      {!isCollapsed ? <span>{label}</span> : null}
    </Link>
  );
}

function SidebarGhost({
  icon,
  isCollapsed,
  label,
}: {
  icon: ReactNode;
  isCollapsed: boolean;
  label: string;
}) {
  return (
    <button
      className={`flex w-full items-center rounded-[16px] text-left text-[13px] font-medium text-violet-50/60 transition hover:bg-white/10 hover:text-white ${
        isCollapsed ? "justify-center px-1.5 py-2" : "gap-2.5 px-3 py-2"
      }`}
      title={isCollapsed ? label : undefined}
      type="button"
    >
      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white/9 text-white">
        {icon}
      </span>
      {!isCollapsed ? <span>{label}</span> : null}
    </button>
  );
}

function SidebarGroup({
  icon,
  isCollapsed,
  isOpen,
  label,
  onToggle,
  children,
}: {
  icon: ReactNode;
  isCollapsed: boolean;
  isOpen: boolean;
  label: string;
  onToggle: () => void;
  children: ReactNode;
}) {
  if (isCollapsed) {
    return (
      <div className="relative">
        <button
          className="flex w-full justify-center rounded-[16px] bg-white/5 px-1.5 py-2 text-violet-50/74 transition hover:bg-white/10 hover:text-white"
          onClick={onToggle}
          title={label}
          type="button"
        >
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white/10 text-white">
            {icon}
          </span>
        </button>

        {isOpen ? (
          <div className="absolute left-[calc(100%+0.85rem)] top-1/2 z-50 min-w-[14rem] -translate-y-1/2 rounded-[22px] border border-white/12 bg-[linear-gradient(180deg,rgba(88,58,129,0.98),rgba(63,39,93,0.99))] p-3 shadow-[0_24px_50px_rgba(18,10,29,0.32)] backdrop-blur">
            <div className="mb-2.5 flex items-center gap-3 rounded-[16px] border border-white/8 bg-white/6 px-3 py-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white/12 text-white">
                {icon}
              </span>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-violet-50/66">
                  Grupo
                </p>
                <p className="text-[13px] font-semibold text-white">{label}</p>
              </div>
            </div>

            <p className="px-2 pb-2 text-[11px] font-semibold uppercase tracking-[0.28em] text-violet-50/70">
              {label}
            </p>
            <div className="space-y-2">{children}</div>
          </div>
        ) : null}
      </div>
    );
  }

  return (
    <div className="rounded-[20px] border border-white/8 bg-white/5 px-2.5 py-2.5">
      <button
        className="flex w-full items-center justify-between gap-3 rounded-[16px] px-2 py-1.5 text-left transition hover:bg-white/7"
        onClick={onToggle}
        type="button"
      >
        <span className="flex items-center gap-3">
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white/10 text-white">
            {icon}
          </span>
          <span className="text-[10px] font-semibold uppercase tracking-[0.24em] text-violet-50/72">
            {label}
          </span>
        </span>
        <span
          className={`text-sm text-violet-50/72 transition-transform duration-200 ${
            isOpen ? "rotate-180" : ""
          }`}
        >
          <ChevronIcon />
        </span>
      </button>

      {isOpen ? <div className="mt-3 space-y-2">{children}</div> : null}
    </div>
  );
}

function HomeIcon() {
  return (
    <svg
      aria-hidden="true"
      className="h-4.5 w-4.5"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.8"
      viewBox="0 0 24 24"
    >
      <path d="M3 10.5 12 3l9 7.5" />
      <path d="M5.5 9.5V20h13V9.5" />
      <path d="M9.5 20v-5.5h5V20" />
    </svg>
  );
}

function UsersIcon() {
  return (
    <svg
      aria-hidden="true"
      className="h-4.5 w-4.5"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.8"
      viewBox="0 0 24 24"
    >
      <path d="M16.5 19a4.5 4.5 0 0 0-9 0" />
      <circle cx="12" cy="9" r="3.25" />
      <path d="M19.5 19a3.5 3.5 0 0 0-2.75-3.4" />
      <path d="M16.5 6.5a3 3 0 0 1 0 5.75" />
    </svg>
  );
}

function FolderIcon() {
  return (
    <svg
      aria-hidden="true"
      className="h-4.5 w-4.5"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.8"
      viewBox="0 0 24 24"
    >
      <path d="M3.75 7.5a2.25 2.25 0 0 1 2.25-2.25h3.1l1.45 1.7h7.4A2.25 2.25 0 0 1 20.25 9.2v7.3A2.25 2.25 0 0 1 18 18.75H6A2.25 2.25 0 0 1 3.75 16.5v-9Z" />
    </svg>
  );
}

function ShieldIcon() {
  return (
    <svg
      aria-hidden="true"
      className="h-4.5 w-4.5"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.8"
      viewBox="0 0 24 24"
    >
      <path d="M12 3 5.5 5.75v5.2c0 4.52 2.76 8.55 6.5 10.05 3.74-1.5 6.5-5.53 6.5-10.05v-5.2L12 3Z" />
      <path d="m9.75 12 1.55 1.55L14.75 10" />
    </svg>
  );
}

function CartIcon() {
  return (
    <svg
      aria-hidden="true"
      className="h-4.5 w-4.5"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.8"
      viewBox="0 0 24 24"
    >
      <circle cx="9" cy="19" r="1.5" />
      <circle cx="17" cy="19" r="1.5" />
      <path d="M3.5 4.5h2l2.1 9.2a1 1 0 0 0 1 .8h8.8a1 1 0 0 0 1-.78l1.4-6.72H7" />
    </svg>
  );
}

function BoxesIcon() {
  return (
    <svg
      aria-hidden="true"
      className="h-4.5 w-4.5"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.8"
      viewBox="0 0 24 24"
    >
      <path d="M12 3 4.5 7 12 11 19.5 7 12 3Z" />
      <path d="M4.5 7v8L12 19v-8" />
      <path d="M19.5 7v8L12 19" />
    </svg>
  );
}

function ChartIcon() {
  return (
    <svg
      aria-hidden="true"
      className="h-4.5 w-4.5"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.8"
      viewBox="0 0 24 24"
    >
      <path d="M4.5 19.5h15" />
      <path d="M7.5 17v-5" />
      <path d="M12 17V9" />
      <path d="M16.5 17V6" />
    </svg>
  );
}

function ChevronIcon() {
  return (
    <svg
      aria-hidden="true"
      className="h-4 w-4"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="2"
      viewBox="0 0 24 24"
    >
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

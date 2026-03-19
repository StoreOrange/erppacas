#!/usr/bin/env python3
from __future__ import annotations

import argparse
import os
import signal
import subprocess
import sys
import time
from pathlib import Path


ROOT_DIR = Path(__file__).resolve().parent
BACKEND_DIR = ROOT_DIR / "erp" / "backend"
FRONTEND_DIR = ROOT_DIR / "erp" / "frontend"
DEFAULT_ADMIN_USERNAME = "master"
DEFAULT_ADMIN_PASSWORD = "020416"
DEFAULT_ADMIN_EMAIL = "master@local.dev"


def run_command(command: list[str], *, cwd: Path) -> int:
    print(f"$ {' '.join(command)}")
    result = subprocess.run(command, cwd=cwd)
    return result.returncode


def ensure_backend_exists() -> None:
    if not BACKEND_DIR.exists():
        print("No se encontro el backend en erp/backend.")
        sys.exit(1)


def print_status() -> None:
    print("Estado local del sistema")
    print("- Backend Django: listo")
    print("- Base de datos esperada: erpsystem")
    print(f"- Frontend generado: {'si' if (FRONTEND_DIR / 'package.json').exists() else 'no'}")
    print("")
    print("URLs utiles cuando el backend este arriba:")
    print("- http://127.0.0.1:8000/health/")
    print("- http://127.0.0.1:8000/admin/")
    print("- http://127.0.0.1:8000/api/auth/login/")
    print("- http://127.0.0.1:3000/")
    if not (FRONTEND_DIR / "package.json").exists():
        print("")
        print("Nota: erp/frontend sigue vacio. La web completa aun no existe.")


def setup_backend() -> int:
    ensure_backend_exists()

    if not (BACKEND_DIR / ".env").exists():
        print("Falta el archivo erp/backend/.env. Crea uno desde .env.example.")
        return 1

    steps = [
        ["uv", "sync"],
        ["uv", "run", "python", "manage.py", "migrate"],
    ]
    for step in steps:
        code = run_command(step, cwd=BACKEND_DIR)
        if code != 0:
            return code
    code = ensure_default_admin()
    if code != 0:
        return code
    return 0


def setup_frontend() -> int:
    if not FRONTEND_DIR.exists() or not (FRONTEND_DIR / "package.json").exists():
        print("No se encontro un frontend listo en erp/frontend.")
        return 1

    env_local = FRONTEND_DIR / ".env.local"
    if not env_local.exists():
        env_local.write_text("NEXT_PUBLIC_API_URL=http://127.0.0.1:8000\n", encoding="utf-8")

    if not (FRONTEND_DIR / "node_modules").exists():
        return run_command(["npm", "install"], cwd=FRONTEND_DIR)

    return 0


def ensure_default_admin() -> int:
    script = f"""
from django.contrib.auth.models import Group, User
from apps.accounts.models import Profile

username = "{DEFAULT_ADMIN_USERNAME}"
password = "{DEFAULT_ADMIN_PASSWORD}"
email = "{DEFAULT_ADMIN_EMAIL}"

user, created = User.objects.get_or_create(
    username=username,
    defaults={{
        "email": email,
        "is_staff": True,
        "is_superuser": True,
        "is_active": True,
    }},
)
user.email = email
user.is_staff = True
user.is_superuser = True
user.is_active = True
user.set_password(password)
user.first_name = "Master"
user.last_name = "Admin"
user.save()

Profile.objects.update_or_create(
    user=user,
    defaults={{
        "first_name": "Master",
        "last_name": "Admin",
        "phone": "",
        "address": "",
        "is_active": True,
    }},
)

group, _ = Group.objects.get_or_create(name="admin")
user.groups.add(group)

print("Usuario admin local listo:")
print(f"- username: {{username}}")
print(f"- password: {{password}}")
print(f"- creado: {{created}}")
"""
    return run_command(
        ["uv", "run", "python", "manage.py", "shell", "-c", script],
        cwd=BACKEND_DIR,
    )


def run_backend(host: str, port: int) -> int:
    code = setup_backend()
    if code != 0:
        return code

    print("")
    print("Backend listo para iniciar.")
    print(f"Servidor: http://{host}:{port}")
    print(f"Admin web: http://{host}:{port}/admin/")
    print(f"Usuario admin local: {DEFAULT_ADMIN_USERNAME}")
    print(f"Clave admin local: {DEFAULT_ADMIN_PASSWORD}")
    return run_command(
        ["uv", "run", "python", "manage.py", "runserver", f"{host}:{port}"],
        cwd=BACKEND_DIR,
    )


def run_all(host: str, backend_port: int, frontend_port: int) -> int:
    code = setup_backend()
    if code != 0:
        return code

    code = setup_frontend()
    if code != 0:
        return code

    print("")
    print("Sistema local listo para iniciar.")
    print(f"Backend: http://{host}:{backend_port}")
    print(f"Admin web: http://{host}:{backend_port}/admin/")
    print(f"Frontend: http://127.0.0.1:{frontend_port}/")
    print(f"Usuario admin local: {DEFAULT_ADMIN_USERNAME}")
    print(f"Clave admin local: {DEFAULT_ADMIN_PASSWORD}")
    print("")
    print("Presiona Ctrl+C para detener ambos servicios.")

    backend_process = subprocess.Popen(
        ["uv", "run", "python", "manage.py", "runserver", f"{host}:{backend_port}"],
        cwd=BACKEND_DIR,
    )
    frontend_env = os.environ.copy()
    frontend_env["PORT"] = str(frontend_port)
    frontend_process = subprocess.Popen(
        ["npm", "run", "dev", "--", "--hostname", "127.0.0.1", "--port", str(frontend_port)],
        cwd=FRONTEND_DIR,
        env=frontend_env,
    )

    processes = [backend_process, frontend_process]

    try:
        while True:
            for process in processes:
                code = process.poll()
                if code is not None:
                    for other in processes:
                        if other.poll() is None:
                            other.terminate()
                    return code
            time.sleep(1)
    except KeyboardInterrupt:
        for process in processes:
            if process.poll() is None:
                process.send_signal(signal.SIGINT)
        return 0


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Arranque local del ERP. Hoy inicia el backend Django."
    )
    subparsers = parser.add_subparsers(dest="command")

    subparsers.add_parser("status", help="Muestra el estado actual del proyecto.")
    subparsers.add_parser(
        "setup", help="Instala dependencias del backend y ejecuta migraciones."
    )
    subparsers.add_parser(
        "setup-frontend", help="Prepara el frontend local y su archivo .env.local."
    )

    runserver_parser = subparsers.add_parser(
        "runserver", help="Ejecuta migraciones y levanta Django."
    )
    runserver_parser.add_argument("--host", default="127.0.0.1")
    runserver_parser.add_argument("--port", type=int, default=8000)

    start_parser = subparsers.add_parser(
        "start", help="Levanta backend y frontend con un solo comando."
    )
    start_parser.add_argument("--host", default="127.0.0.1")
    start_parser.add_argument("--backend-port", type=int, default=8000)
    start_parser.add_argument("--frontend-port", type=int, default=3000)

    args = parser.parse_args()

    if args.command in (None, "start"):
        host = getattr(args, "host", "127.0.0.1")
        backend_port = getattr(args, "backend_port", 8000)
        frontend_port = getattr(args, "frontend_port", 3000)
        return run_all(host, backend_port, frontend_port)

    if args.command == "runserver":
        host = getattr(args, "host", "127.0.0.1")
        port = getattr(args, "port", 8000)
        return run_backend(host, port)

    if args.command == "setup":
        return setup_backend()

    if args.command == "setup-frontend":
        return setup_frontend()

    if args.command == "status":
        print_status()
        return 0

    parser.print_help()
    return 1


if __name__ == "__main__":
    raise SystemExit(main())

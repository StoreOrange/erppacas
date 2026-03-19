# Proyecto Final ERP

Base inicial del sistema ERP con:

- Backend: Django + Django REST Framework + Python 3.13
- Base de datos: PostgreSQL
- Frontend recomendado: Next.js + React + TypeScript + Tailwind CSS

## Estructura

- `erp/backend`: backend Django y API REST
- `erp/frontend`: espacio reservado para la app web
- `docs/setup-local.md`: guia de instalacion local para cualquier desarrollador

## Estado actual

Ya queda preparada la primera base del backend:

- conexion a PostgreSQL por variables de entorno
- migraciones con Django
- perfiles de usuario
- roles por grupos de Django
- autenticacion JWT
- endpoint para crear el primer superusuario
- endpoint para crear usuarios con roles y perfil

## Arranque rapido del backend

```bash
python3 run_local.py
```

Eso ahora levanta:

- backend Django en `http://127.0.0.1:8000`
- frontend Next.js en `http://127.0.0.1:3000`

Comandos utiles:

```bash
python3 run_local.py status
python3 run_local.py setup
python3 run_local.py setup-frontend
python3 run_local.py runserver --host 127.0.0.1 --port 8000
python3 run_local.py start
```

Credenciales locales del admin web creadas automaticamente por `run_local.py`:

- usuario: `master`
- clave: `020416`
- acceso: `http://127.0.0.1:8000/admin/`

Puntos de entrada del backend:

- `http://127.0.0.1:8000/admin`
- `http://127.0.0.1:8000/health/`

## Endpoints iniciales

- `GET /health/`
- `POST /api/auth/bootstrap-admin/`
- `POST /api/auth/users/`
- `POST /api/auth/login/`
- `POST /api/auth/refresh/`
- `GET /api/auth/me/`

## Paso Actual

Hoy ya puedes correr el backend y probar la API.
Ya existe una primera web con login y un home basico.

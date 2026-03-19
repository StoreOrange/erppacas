# Instalacion Local

Esta guia deja lista la maquina de cualquier desarrollador que clone el repositorio.

## Stack acordado

- Python 3.13
- Django
- Django REST Framework
- PostgreSQL
- Next.js
- React
- TypeScript
- Tailwind CSS

## Requisitos recomendados en macOS

- Homebrew
- `uv`
- `fnm`
- PostgreSQL
- Node 22 LTS

## Backend

```bash
python3 run_local.py
```

Ese comando levanta backend y frontend juntos.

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

## Endpoints base ya disponibles

- `GET /health/`
- `POST /api/auth/bootstrap-admin/`
- `POST /api/auth/users/`
- `POST /api/auth/login/`
- `POST /api/auth/refresh/`
- `GET /api/auth/me/`

Ejemplo para crear el primer administrador:

```bash
curl -X POST http://127.0.0.1:8000/api/auth/bootstrap-admin/ \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@example.com",
    "username": "admin",
    "password": "Admin1234",
    "profile": {
      "first_name": "Admin",
      "last_name": "Local"
    },
    "role_names": ["admin"]
  }'
```

## Variables locales del backend

Archivo: `erp/backend/.env`

Valores iniciales sugeridos para desarrollo local:

```env
DJANGO_SECRET_KEY=change-this-in-local-too-please-use-32-chars-minimum
DJANGO_DEBUG=True
DJANGO_ALLOWED_HOSTS=127.0.0.1,localhost
POSTGRES_SERVER=localhost
POSTGRES_PORT=5432
POSTGRES_DB=erpsystem
POSTGRES_USER=user
POSTGRES_PASSWORD=1234
```

## PostgreSQL

Crear la base local:

```bash
createdb erpsystem
```

Si `createdb` no esta en tu `PATH`, usa la ruta completa de la version elegida de PostgreSQL.

## Frontend

Ya existe una primera base en codigo con:

- Next.js
- React
- TypeScript
- Tailwind CSS
- login conectado al backend
- home inicial basico

## Flujo de trabajo recomendado

- `main`: rama estable
- `desarrollo1`: rama del desarrollador 1
- `desarrollo2`: rama del desarrollador 2

Cada desarrollador trabaja en su rama y luego abre PR hacia `main`.

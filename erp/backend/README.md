# ERP Backend

Backend inicial con Django + Django REST Framework + PostgreSQL.

## Ejecutar

```bash
cp .env.example .env
uv venv --python 3.13
source .venv/bin/activate
uv sync
uv run python manage.py migrate
uv run python manage.py runserver
```

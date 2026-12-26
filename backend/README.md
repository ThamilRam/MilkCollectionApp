## Render deployment

Use the following start command for the FastAPI service:

```text
gunicorn -k uvicorn.workers.UvicornWorker -w 2 --timeout 120 --graceful-timeout 30 --keep-alive 5 api.index:app
```

Set `COOKIE_SECURE=true` and keep the database pool settings at their defaults unless
the Render PostgreSQL connection limit requires adjustment:

```text
DB_POOL_SIZE=5
DB_MAX_OVERFLOW=5
DB_POOL_TIMEOUT_SECONDS=30
DB_POOL_RECYCLE_SECONDS=240
DB_CONNECT_TIMEOUT_SECONDS=10
```
# QA Manager

Aplicação web standalone para gestão de projetos de qualidade, casos de teste, ciclos de execução e evidências.

## Executar com Docker

```bash
docker compose up --build
```

- Frontend: `http://localhost:5173`
- API: `http://localhost:8000`
- Swagger/OpenAPI: `http://localhost:8000/docs`

## Desenvolvimento local

Backend:

```bash
cd backend
python -m pip install -r requirements.txt
uvicorn app.main:app --reload
```

Frontend:

```bash
cd frontend
npm install
npm run dev
```

SQLite local pode ser usado sem Docker definindo `DATABASE_URL=sqlite:///./qa_manager.db`.
Para PostgreSQL local, use o driver instalado pelo projeto na URL, por exemplo:
`DATABASE_URL=postgresql+psycopg://usuario:senha@localhost:5432/qa_manager`.

## Testes de API

Na raiz de `qa-manager`:

```bash
python -m pip install -r backend/requirements.txt
pytest -q tests/api
```

## Testes E2E

Com os containers ou servidores locais ativos:

```bash
python -m pip install pytest playwright
python -m playwright install chromium
pytest -q -m e2e tests/e2e
```

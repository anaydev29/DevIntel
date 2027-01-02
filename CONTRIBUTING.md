# Contributing to DevIntel

Thanks for helping out. Bug reports, ideas and pull requests are all welcome.

## Before you start

- Search the existing issues first.
- For a new feature or a large change, open an issue and agree on the approach before writing code.

## Claim an issue first

**Comment, get assigned, then open a pull request.**

1. Comment on the issue and say how you plan to solve it.
2. Wait for the maintainer to assign it to you.
3. Only then start work and open a pull request that links the issue.

- Pull requests from people who aren't assigned to the linked issue may be closed.
- For something with no issue yet, open one first.
- One issue at a time per person.
- If there is no update for 7 days, the issue may be given to someone else.

## Set up the project

You need Python 3.12+ and Node.js 20.19+ or 22.12+. Fork the repo, then:

```bash
git clone https://github.com/<your-username>/DevIntel.git
cd DevIntel/backend
python -m venv .venv
source .venv/bin/activate          # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env
```

### Database

Pick one:

- **SQLite (simplest):** set `DATABASE_URL=sqlite:///devintel.db` in `.env`.
- **PostgreSQL with Docker:** run `docker compose up -d` in `backend/`. The URL in `.env.example` already matches.

Never point your local setup at a production database.

### Run

In `backend/`:

```bash
python -m app.seed                 # create tables and the technology catalog
python run_pipeline.py             # collect data (needs internet; a GITHUB_TOKEN is recommended)
uvicorn app.main:app --reload
```

In a second terminal:

```bash
cd frontend
npm install
npm run dev                        # http://localhost:5173
```

Google login is optional. Leave those variables empty to run without accounts.

## Make a change

1. Create a branch from `main`: `git checkout -b fix/short-description` (or `feat/`, `docs/`).
2. Keep each pull request to one topic.
3. Add or update tests for backend changes.
4. Check your work:

```bash
cd backend && pytest -q
cd ../frontend && npm run lint && npm run build
```

To run the tests against PostgreSQL, set `TEST_DATABASE_URL`.

5. Push to your fork and open a pull request against `main`. Link the issue (`Closes #12`) and add screenshots for UI changes.

## Secrets and security

- Never commit `.env`, tokens or passwords.
- Don't report security problems in a public issue. Contact [@anaydev29](https://github.com/anaydev29) privately.

## License

By contributing, you agree that your work is released under the [MIT License](LICENSE).

<div align="center">

<img src="frontend/public/logo-animated.svg" alt="DevIntel logo" width="160">

# DevIntel

### What should you learn next? Let the data answer.

[![Live site](https://img.shields.io/badge/Live-devintel.in-ff5ca8?style=for-the-badge)](https://devintel.in)
[![License: MIT](https://img.shields.io/badge/License-MIT-ffe14d?style=for-the-badge)](LICENSE)
[![PRs welcome](https://img.shields.io/badge/PRs-welcome-3ddc97?style=for-the-badge)](CONTRIBUTING.md)

![Python](https://img.shields.io/badge/Python-3.12-3776AB?logo=python&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-009688?logo=fastapi&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?logo=postgresql&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)
![Three.js](https://img.shields.io/badge/Three.js-000000?logo=threedotjs&logoColor=white)

[**Live demo**](https://devintel.in) · [Features](#-features) · [How the score works](#-how-the-score-works) · [Quick start](#-quick-start) · [Contribute](#-contributing)

</div>

---

## 💡 Why DevIntel?

GitHub Trending, Stack Overflow, Hacker News and job posts each show **one slice** of the picture, and mostly what is *already* popular.

DevIntel pulls public data from **GitHub, Stack Overflow, Hacker News, dev.to, npm, PyPI, Wikipedia, Hugging Face and Kaggle**, tracks **90 technologies**, and highlights what is **growing fastest**.

## ✨ Features

| | Feature | What you get |
|:-:|---|---|
| 📊 | **DevIntel Score** | A transparent 0–100 score built from 8 weighted signals |
| 🚀 | **Taking Off flag** | Spots rising technologies that more than one source agrees on |
| 🧪 | **Backtest** | Checks how often past flags were right (7, 14 or 30 days) |
| 🎯 | **Skill gap analyzer** | Suggests what to learn next from your skills or public GitHub repos |
| ⚖️ | **Compare** | 2–3 technologies side by side, with score history |
| 🤖 | **AI and data hub** | Trending Hugging Face and Kaggle items |
| 💬 | **Community** | Discussions with votes, reports and moderation tools |

## 🧮 How the score works

Each technology gets a **percentile rank** on every signal, so huge ecosystems don't flatten everyone else. The score is the weighted average of those ranks. If a signal is missing, the other weights are rebalanced.

| Signal | Weight |
|---|---:|
| Stack Overflow questions (30 days) | 22% |
| Hacker News job posts | 18% |
| GitHub repositories | 13% |
| Stars on top GitHub repositories | 13% |
| Wikipedia page views (30 days) | 12% |
| Hacker News stories (30 days) | 9% |
| Stack Overflow questions (all time) | 8% |
| Hacker News points (30 days) | 5% |

<details>
<summary><b>When is something "Taking Off"?</b></summary>

<br>

All of these must be true, with at least 7 days of history:

- DevIntel Score of 20 or more
- 30-day growth of at least 15%
- At least 2 growth signals are positive
- Growth is in the top 20% of technologies that pass the score bar

</details>

## 🏗️ Architecture

```mermaid
flowchart LR
    A["GitHub Actions<br/>daily"] --> B["Python collectors"]
    B --> C[("PostgreSQL<br/>Supabase")]
    C --> D["Analysis<br/>scores and growth"]
    D --> C
    C --> E["FastAPI"]
    E --> F["React 19 app"]
```

## 🚀 Quick Start

**Requirements:** Python 3.12+, Node.js 20.19+ or 22.12+, and PostgreSQL (or SQLite for local dev).

```bash
git clone https://github.com/anaydev29/DevIntel.git
cd DevIntel
```

### 1. Backend

```bash
cd backend
python -m venv .venv
source .venv/bin/activate    # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env         # Then edit .env with your DATABASE_URL and GITHUB_TOKEN
python -m app.seed           # Initialize tables and the technology catalog
python run_pipeline.py       # Run all collectors and analysis
uvicorn app.main:app --reload
```

### 2. Frontend

```bash
cd frontend
npm install
npm run dev                  # Runs on http://localhost:5173, proxies API to :8000
```

### 3. Tests

```bash
cd backend
pytest -q                    # Runs against an in-memory SQLite database
```

```bash
cd frontend
npm run lint
npm run build
```

These checks run automatically on every pull request to `main`.

## 🛡️ Built to be safe

- **Rate limits:** 30 requests/min per IP on rankings and technology endpoints; 5/min and 30/hour on the skill gap analyzer
- **Row-Level Security** on PostgreSQL tables
- **Caching** for read-heavy endpoints
- **API docs and source maps off** in production

## ☁️ Deployment

DevIntel is designed for single-server deployment. A `Dockerfile` is included in the repo root. It installs Python dependencies, builds the React frontend, and serves both via FastAPI.

To deploy on platforms like Render or Railway:

1. Set `ENVIRONMENT=production` in your environment variables.
2. Provide `DATABASE_URL` (use the Supabase Session Pooler), `SESSION_SECRET`, and `PUBLIC_BASE_URL`, and set `COOKIE_SECURE=true`.
3. Behind a reverse proxy, set `TRUSTED_PROXY_HOPS` (usually `1`) so rate limits see each visitor's IP.
4. The platform will auto-detect the Dockerfile and build the image.

## 🗺️ Roadmap

- [x] Multi-source daily data pipeline with GitHub Actions
- [x] DevIntel Score, 30-day growth, and "Taking Off" emerging flag
- [x] Dashboard: Rankings, Compare, Blogs, News, Trending Repos, AI Hub
- [x] Skill-gap analyzer (GitHub integration + manual selection)
- [x] Google OAuth, user profiles, saved skills, and watchlists
- [x] Community discussions with full moderation tools and audit logs
- [x] Backtest validation for the emerging flag algorithm
- [x] Production hardening: rate limiting, RLS, caching, and disabled debug endpoints
- [ ] Fine-tune "Taking Off" thresholds as 60+ days of historical data accumulates
- [ ] Add Reddit and State of JS survey data sources

## 🤝 Contributing

Contributions, feedback, and feature requests are welcome. Read the [contributing guide](CONTRIBUTING.md) before you open an issue or a pull request.

## 🔐 Security

Please don't report vulnerabilities in public issues. Follow the [security policy](SECURITY.md).

## 👨‍💻 About

Built by **Anay Shivhare** — [GitHub: @anaydev29](https://github.com/anaydev29)

## 📄 License

Released under the [MIT License](LICENSE).

<div align="center">

**If DevIntel helps you, give it a ⭐**

</div>

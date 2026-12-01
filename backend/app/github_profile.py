"""Reads a user's PUBLIC GitHub repositories and detects technologies from their languages, topics,
and (for the most recent repos) their dependency manifests. Nothing is stored; the username is only
used for this one request."""
import base64
import json
import re
from collections import Counter

import httpx
from sqlalchemy.orm import Session

from app.normalize import resolve_technology

USERNAME_RE = re.compile(r"^[A-Za-z0-9](?:[A-Za-z0-9-]{0,38})$")

# Dependency/package name -> DevIntel slug. Values MUST exist in your seed.py catalog
# (unknown slugs are silently skipped, so this is safe to extend).
DEP_TO_SLUG = {
    # JS / TS (package.json)
    "react": "react", "react-dom": "react", "next": "nextjs", "vue": "vue",
    "@angular/core": "angular", "svelte": "svelte", "express": "express",
    "fastify": "fastify", "@nestjs/core": "nestjs", "electron": "electron",
    "three": "threejs", "tailwindcss": "tailwindcss", "bootstrap": "bootstrap",
    "typescript": "typescript",
    # Python (requirements.txt / pyproject.toml)
    "fastapi": "fastapi", "django": "django", "flask": "flask",
    "torch": "pytorch", "tensorflow": "tensorflow", "langchain": "langchain",
    "numpy": "numpy", "pandas": "pandas", "scikit-learn": "scikit-learn",
    "streamlit": "streamlit", "gradio": "gradio", "transformers": "huggingface",
}

# Only inspect manifests for this many recent repos (keeps latency + API calls bounded).
MANIFEST_SCAN_LIMIT = 20


class GithubError(Exception):
    def __init__(self, status: int, message: str):
        super().__init__(message)
        self.status, self.message = status, message


class _RateLimited(Exception):
    """Internal signal: stop manifest scanning, keep language/topic results."""


def fetch_repos(client: httpx.Client, username: str) -> list[dict]:
    """Most recently pushed original (non-fork) public repositories, up to 100."""
    if not USERNAME_RE.match(username):
        raise GithubError(422, "That does not look like a valid GitHub username")
    try:
        resp = client.get(f"https://api.github.com/users/{username}/repos",
                          params={"per_page": 100, "sort": "pushed", "type": "owner"})
    except httpx.HTTPError:
        raise GithubError(503, "Could not reach GitHub. Try again in a moment.") from None
    if resp.status_code == 404:
        raise GithubError(404, f"GitHub user '{username}' was not found")
    if resp.status_code in (403, 429):
        raise GithubError(503, "GitHub rate limit reached. Try again later or add your skills manually.")
    if resp.status_code != 200:
        raise GithubError(503, "GitHub returned an unexpected error. Try again later.")
    return [r for r in resp.json() if not r.get("fork")]


def _fetch_manifest(client: httpx.Client, full_name: str, filename: str) -> str | None:
    """Fetch one file's decoded text. Returns None on any failure; raises _RateLimited on 403/429."""
    try:
        r = client.get(f"https://api.github.com/repos/{full_name}/contents/{filename}", timeout=8)
    except httpx.HTTPError:
        return None
    if r.status_code in (403, 429):
        raise _RateLimited()
    if r.status_code != 200:
        return None
    try:
        data = r.json()
        if data.get("encoding") != "base64" or not data.get("content"):
            return None
        return base64.b64decode(data["content"]).decode("utf-8", errors="ignore")
    except (ValueError, KeyError):
        return None


def _slugs_from_manifest(text: str, language: str) -> set[str]:
    """Extract DevIntel slugs from a package.json or a Python manifest."""
    found: set[str] = set()
    if language in ("JavaScript", "TypeScript"):
        try:
            pkg = json.loads(text)
        except (json.JSONDecodeError, TypeError):
            return found
        deps = {**(pkg.get("dependencies") or {}), **(pkg.get("devDependencies") or {})}
        for dep in deps:
            if slug := DEP_TO_SLUG.get(dep.lower()):
                found.add(slug)
    else:  # Python: match dep names as whole tokens (so 'torch' won't match 'torchvision')
        lowered = text.lower()
        for dep, slug in DEP_TO_SLUG.items():
            if re.search(rf"(?<![a-z0-9-]){re.escape(dep)}(?![a-z0-9-])", lowered):
                found.add(slug)
    return found


def detect_technologies(db: Session, repos: list[dict], client: httpx.Client | None = None) -> Counter:
    """tech_id -> number of repositories that use it (via main language, topics, and manifests)."""
    counts: Counter = Counter()
    manifest_budget = MANIFEST_SCAN_LIMIT
    for repo in repos:
        names = [repo.get("language")] + list(repo.get("topics") or [])
        found = set()
        for name in names:
            if name and (tech := resolve_technology(db, name)):
                found.add(tech.id)

        # Framework detection from manifests: only recent repos, only JS/TS/Python.
        language = repo.get("language")
        full_name = repo.get("full_name")
        if client is not None and manifest_budget > 0 and full_name and language in ("JavaScript", "TypeScript", "Python"):
            manifest_budget -= 1
            filenames = ["package.json"] if language in ("JavaScript", "TypeScript") else ["requirements.txt", "pyproject.toml"]
            for fname in filenames:
                try:
                    text = _fetch_manifest(client, full_name, fname)
                except _RateLimited:
                    manifest_budget = 0          # stop scanning manifests; keep what we have
                    text = None
                if text:
                    for slug in _slugs_from_manifest(text, language):
                        if tech := resolve_technology(db, slug):
                            found.add(tech.id)
                    # A JS/TS repo with a package.json is using Node tooling.
                    if language in ("JavaScript", "TypeScript") and (tech := resolve_technology(db, "nodejs")):
                        found.add(tech.id)
                    break                        # found a manifest; no need to try the next filename

        counts.update(found)
    return counts
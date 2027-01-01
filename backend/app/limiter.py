import os

from fastapi import Request
from slowapi import Limiter
from slowapi.util import get_remote_address

# Number of reverse proxies in front of the app. 0 means visitors connect to it directly.
PROXY_HOPS = int(os.getenv("TRUSTED_PROXY_HOPS", "0"))


def client_ip(request: Request) -> str:
    """The visitor's address. Each proxy appends to X-Forwarded-For, so count from the right:
    anything further left was sent by the client and can be faked."""
    if PROXY_HOPS > 0:
        hosts = [h.strip() for h in ",".join(request.headers.getlist("x-forwarded-for")).split(",") if h.strip()]
        if len(hosts) >= PROXY_HOPS:
            return hosts[-PROXY_HOPS]
    return get_remote_address(request)


# Limits are based on IP address
limiter = Limiter(key_func=client_ip)
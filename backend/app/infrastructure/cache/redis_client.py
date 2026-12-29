"""Redis client and simple login rate-limiting helpers."""

import redis

from app.core.config import settings

redis_client = redis.from_url(settings.redis_url, decode_responses=True)

LOGIN_MAX_FAILURES = 5
LOGIN_WINDOW_SECONDS = 300  # 5 minutes


def is_login_rate_limited(key: str) -> bool:
    """Return True if the IP/email key has exceeded allowed failed logins."""
    attempts = redis_client.get(f"login_fail:{key}")
    return attempts is not None and int(attempts) >= LOGIN_MAX_FAILURES


def record_failed_login(key: str) -> int:
    """Increment failed login counter and set expiry on first failure."""
    redis_key = f"login_fail:{key}"
    count = redis_client.incr(redis_key)
    if count == 1:
        redis_client.expire(redis_key, LOGIN_WINDOW_SECONDS)
    return int(count)


def clear_failed_logins(key: str) -> None:
    """Clear failed login counter after a successful login."""
    redis_client.delete(f"login_fail:{key}")

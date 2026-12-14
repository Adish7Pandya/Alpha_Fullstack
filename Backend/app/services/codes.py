import hashlib
import hmac
import secrets

from app.core.config import JWT_SECRET

# one row per user per purpose: otp = 6 digits, magic = sign-in link, reset = password link
MINUTES = {"otp": 10, "magic": 10, "reset": 30}
MAX_TRIES = 5  # wrong OTP guesses allowed


def hash_code(code):
    # only 1 million possible OTPs, so a plain hash is easy to crack.
    # mixing in a secret key makes the saved hash useless without it
    return hmac.new(JWT_SECRET.encode(), code.encode(), hashlib.sha256).hexdigest()


def new_otp():
    return f"{secrets.randbelow(1000000):06}"  # like 048213


def new_token():
    return secrets.token_urlsafe(32)  # 43 characters, impossible to guess


def save_code(db, user_id, purpose, code):
    # a new code replaces the old one of the same purpose.
    # the WHERE makes people wait 60 seconds between emails, so nobody can
    # flood an inbox. returns True if saved (send the mail), False if too soon
    row = db.execute(
        "INSERT INTO email_codes (user_id, purpose, code_hash, expires_at) "
        "VALUES (%s, %s, %s, now() + make_interval(mins => %s)) "
        "ON CONFLICT (user_id, purpose) DO UPDATE SET "
        "code_hash = EXCLUDED.code_hash, attempts = 0, sent_at = now(), "
        "expires_at = EXCLUDED.expires_at "
        "WHERE email_codes.sent_at < now() - interval '60 seconds' "
        "RETURNING user_id",
        (user_id, purpose, hash_code(code), MINUTES[purpose]),
    ).fetchone()
    return row is not None


def check_otp(db, email, code):
    # count the try first; only MAX_TRIES are allowed
    row = db.execute(
        "UPDATE email_codes c SET attempts = attempts + 1 FROM users u "
        "WHERE c.user_id = u.id AND u.email = %s AND c.purpose = 'otp' "
        "AND c.expires_at > now() AND c.attempts < %s "
        "RETURNING c.user_id, c.code_hash",
        (email.lower(), MAX_TRIES),
    ).fetchone()

    # compare_digest doesn't leak information through timing
    if not row or not hmac.compare_digest(row["code_hash"], hash_code(code)):
        return None

    db.execute("DELETE FROM email_codes WHERE user_id = %s AND purpose = 'otp'",
               (row["user_id"],))  # works only once
    return row["user_id"]


def use_token(db, purpose, token):
    # for links: the token is long, so no try-counting needed.
    # deleting the row while reading it makes the link work only once
    row = db.execute(
        "DELETE FROM email_codes WHERE purpose = %s AND code_hash = %s "
        "AND expires_at > now() RETURNING user_id",
        (purpose, hash_code(token)),
    ).fetchone()
    return row["user_id"] if row else None


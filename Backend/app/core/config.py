import os

from dotenv import load_dotenv

load_dotenv()  # read the .env file

DATABASE_URL = os.getenv("DATABASE_URL", "dbname=snip")
JWT_SECRET = os.environ["JWT_SECRET"]  # the app won't start without it

# email server (Mailpit while developing)
SMTP_HOST = os.getenv("SMTP_HOST", "localhost")
SMTP_PORT = int(os.getenv("SMTP_PORT", "1025"))
SMTP_USER = os.getenv("SMTP_USER") or os.getenv("SMTP_USERNAME", "")
SMTP_PASSWORD = os.getenv("SMTP_PASSWORD", "")
MAIL_FROM = os.getenv(
    "SMTP_FROM", os.getenv("MAIL_FROM", "Snip <no-reply@snip.to>")
)

# frontend pages used by email links
FRONTEND_URL = os.getenv("FRONTEND_URL", "http://localhost:3000")

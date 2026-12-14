from psycopg.rows import dict_row
from psycopg_pool import ConnectionPool

from app.core.config import DATABASE_URL

# all requests share 10 connections; extra ones wait up to 3 seconds
pool = ConnectionPool(
    DATABASE_URL,
    max_size=10,
    timeout=3,
    kwargs={"row_factory": dict_row},  # rows come back as dictionaries
    open=True,
)

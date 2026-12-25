import os
import sqlite3
from contextlib import contextmanager
from pathlib import Path

DB = Path(__file__).resolve().parents[2] / "interviewmate.db"
URL = os.getenv("DATABASE_URL")  # set on Render to use PostgreSQL

if URL:
    import psycopg
    Duplicate = psycopg.IntegrityError
else:
    Duplicate = sqlite3.IntegrityError


class Postgres:
    def __init__(self, con):
        self.con = con

    def execute(self, sql, values=()):
        return self.con.execute(sql.replace("?", "%s"), values)


@contextmanager
def connect():
    if URL:
        with psycopg.connect(URL) as con:
            yield Postgres(con)
        return
    con = sqlite3.connect(DB)
    try:
        with con:
            yield con
    finally:
        con.close()


def init():
    key = "SERIAL PRIMARY KEY" if URL else "INTEGER PRIMARY KEY"
    blob = "BYTEA" if URL else "BLOB"
    number = "DOUBLE PRECISION" if URL else "REAL"
    with connect() as con:
        con.execute(f"CREATE TABLE IF NOT EXISTS users(id {key}, name TEXT, email TEXT UNIQUE, salt {blob}, hash {blob})")
        con.execute(f"CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY, user_id INTEGER, expires {number})")
        con.execute(f"CREATE TABLE IF NOT EXISTS interviews(id {key}, user_id INTEGER, config TEXT, history TEXT)")
        con.execute("CREATE TABLE IF NOT EXISTS reports(interview_id INTEGER PRIMARY KEY, report TEXT)")
        con.execute("CREATE TABLE IF NOT EXISTS profiles(user_id INTEGER PRIMARY KEY, college TEXT, degree TEXT, skills TEXT, resume TEXT)")
        con.execute(f"CREATE TABLE IF NOT EXISTS activity(interview_id INTEGER, at {number}, seconds {number})")

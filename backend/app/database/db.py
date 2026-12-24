import sqlite3
from contextlib import contextmanager
from pathlib import Path

DB = Path(__file__).resolve().parents[2] / "interviewmate.db"


@contextmanager
def connect():
    con = sqlite3.connect(DB)
    try:
        with con:
            yield con
    finally:
        con.close()


def init():
    with connect() as con:
        con.execute("CREATE TABLE IF NOT EXISTS users(id INTEGER PRIMARY KEY, name TEXT, email TEXT UNIQUE, salt BLOB, hash BLOB)")
        con.execute("CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY, user_id INTEGER, expires REAL)")
        con.execute("CREATE TABLE IF NOT EXISTS interviews(id INTEGER PRIMARY KEY, user_id INTEGER, config TEXT, history TEXT)")
        con.execute("CREATE TABLE IF NOT EXISTS reports(interview_id INTEGER PRIMARY KEY, report TEXT)")
        con.execute("CREATE TABLE IF NOT EXISTS profiles(user_id INTEGER PRIMARY KEY, college TEXT, degree TEXT, skills TEXT, resume TEXT)")
        con.execute("CREATE TABLE IF NOT EXISTS activity(interview_id INTEGER, at REAL, seconds REAL)")

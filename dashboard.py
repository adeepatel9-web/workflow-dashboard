"""
Workflow Automation & Reporting Dashboard - Backend
Queries SQLite database, validates data, and serves analytics as JSON.
"""

import sqlite3
import json
import os
from datetime import datetime

DB_PATH = os.path.join(os.path.dirname(__file__), "../sql/workflow.db")
SCHEMA_PATH = os.path.join(os.path.dirname(__file__), "../sql/schema.sql")

VALID_STATUSES = {"pending", "in_progress", "completed", "blocked"}
VALID_PRIORITIES = {"low", "medium", "high"}


# ── Database Setup ──────────────────────────────────────────────────────────

def init_db():
    """Initialize database from schema."""
    conn = sqlite3.connect(DB_PATH)
    with open(SCHEMA_PATH, "r") as f:
        conn.executescript(f.read())
    conn.commit()
    conn.close()
    print("Database initialized.")


def get_connection():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


# ── Validation ──────────────────────────────────────────────────────────────

def validate_task(task: dict) -> list:
    """Validate task fields. Returns list of errors."""
    errors = []
    if not task.get("title", "").strip():
        errors.append("Title is required.")
    if task.get("status") not in VALID_STATUSES:
        errors.append(f"Invalid status '{task.get('status')}'. Must be one of {VALID_STATUSES}.")
    if task.get("priority") not in VALID_PRIORITIES:
        errors.append(f"Invalid priority '{task.get('priority')}'. Must be one of {VALID_PRIORITIES}.")
    if not task.get("assignee", "").strip():
        errors.append("Assignee is required.")
    return errors


# ── CRUD Operations ─────────────────────────────────────────────────────────

def create_task(task: dict) -> int:
    errors = validate_task(task)
    if errors:
        raise ValueError("Validation errors: " + "; ".join(errors))
    conn = get_connection()
    cur = conn.execute(
        "INSERT INTO tasks (title, assignee, status, priority, due_date) VALUES (?,?,?,?,?)",
        (task["title"], task["assignee"], task["status"], task["priority"], task.get("due_date"))
    )
    conn.commit()
    task_id = cur.lastrowid
    conn.close()
    return task_id


def update_task_status(task_id: int, new_status: str):
    if new_status not in VALID_STATUSES:
        raise ValueError(f"Invalid status: {new_status}")
    conn = get_connection()
    row = conn.execute("SELECT status FROM tasks WHERE id=?", (task_id,)).fetchone()
    if not row:
        conn.close()
        raise LookupError(f"Task {task_id} not found.")
    old_status = row["status"]
    conn.execute("UPDATE tasks SET status=? WHERE id=?", (new_status, task_id))
    conn.execute(
        "INSERT INTO task_logs (task_id, old_status, new_status) VALUES (?,?,?)",
        (task_id, old_status, new_status)
    )
    conn.commit()
    conn.close()


def get_all_tasks() -> list:
    conn = get_connection()
    rows = conn.execute("SELECT * FROM tasks ORDER BY created_at DESC").fetchall()
    conn.close()
    return [dict(r) for r in rows]


# ── Analytics Queries ────────────────────────────────────────────────────────

def get_status_summary() -> dict:
    conn = get_connection()
    rows = conn.execute(
        "SELECT status, COUNT(*) as count FROM tasks GROUP BY status"
    ).fetchall()
    conn.close()
    return {row["status"]: row["count"] for row in rows}


def get_assignee_workload() -> list:
    conn = get_connection()
    rows = conn.execute("""
        SELECT assignee,
               COUNT(*) as total,
               SUM(CASE WHEN status='completed' THEN 1 ELSE 0 END) as completed,
               SUM(CASE WHEN status='blocked'   THEN 1 ELSE 0 END) as blocked
        FROM tasks
        GROUP BY assignee
        ORDER BY total DESC
    """).fetchall()
    conn.close()
    return [dict(r) for r in rows]


def get_overdue_tasks() -> list:
    today = datetime.now().strftime("%Y-%m-%d")
    conn = get_connection()
    rows = conn.execute(
        "SELECT * FROM tasks WHERE due_date < ? AND status != 'completed'",
        (today,)
    ).fetchall()
    conn.close()
    return [dict(r) for r in rows]


def get_dashboard_report() -> dict:
    return {
        "status_summary":    get_status_summary(),
        "assignee_workload": get_assignee_workload(),
        "overdue_tasks":     get_overdue_tasks(),
        "all_tasks":         get_all_tasks(),
    }


# ── Main ─────────────────────────────────────────────────────────────────────

if __name__ == "__main__":
    init_db()
    report = get_dashboard_report()
    print(json.dumps(report, indent=2))

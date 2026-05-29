-- Workflow Automation & Reporting Dashboard
-- Database Schema

CREATE TABLE IF NOT EXISTS tasks (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    title       TEXT NOT NULL,
    assignee    TEXT NOT NULL,
    status      TEXT NOT NULL CHECK(status IN ('pending', 'in_progress', 'completed', 'blocked')),
    priority    TEXT NOT NULL CHECK(priority IN ('low', 'medium', 'high')),
    due_date    TEXT,
    created_at  TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS task_logs (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    task_id     INTEGER NOT NULL,
    old_status  TEXT,
    new_status  TEXT,
    changed_at  TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (task_id) REFERENCES tasks(id)
);

-- Seed data
INSERT INTO tasks (title, assignee, status, priority, due_date) VALUES
    ('Set up CI pipeline',      'alice',   'completed',   'high',   '2025-01-10'),
    ('Write unit tests',        'bob',     'in_progress', 'high',   '2025-01-15'),
    ('Update documentation',    'carol',   'pending',     'medium', '2025-01-20'),
    ('Fix login bug',           'alice',   'completed',   'high',   '2025-01-08'),
    ('Design dashboard UI',     'dave',    'in_progress', 'medium', '2025-01-18'),
    ('Database optimization',   'bob',     'blocked',     'high',   '2025-01-12'),
    ('Code review sprint 3',    'carol',   'pending',     'low',    '2025-01-25'),
    ('Deploy to staging',       'dave',    'completed',   'high',   '2025-01-09');

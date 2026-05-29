# Workflow Automation & Reporting Dashboard

A data-driven reporting dashboard using JavaScript, Python, and SQL to query task databases, track status, and surface analytical insights.

## Tech Stack
- **Python 3** — Backend analytics, validation, database queries
- **SQLite** — Task database with schema + seed data
- **JavaScript + HTML/CSS** — Frontend dashboard with filters
- **SQL** — Status summaries, workload queries, overdue detection

## Features
- Task status tracking (pending / in_progress / completed / blocked)
- Validation rules for all task fields
- Automated data integrity checks
- Analytics: status summary, assignee workload, overdue tasks
- Interactive frontend with filter by status/assignee
- Status change audit log

## Project Structure
```
sql/        - schema.sql (database schema + seed data)
backend/    - dashboard.py (Python analytics & validation)
frontend/   - index.html + dashboard.js (interactive UI)
```

## Run Backend
```bash
cd backend
python3 dashboard.py
```

## View Frontend
Open `frontend/index.html` in a browser — works standalone with mock data.

## Connect Frontend to Backend (Production)
Run Python as a Flask/FastAPI server and replace the mock data line in `dashboard.js`:
```js
const data = await fetch('/api/dashboard').then(r => r.json());
```

/**
 * Workflow Automation & Reporting Dashboard - Frontend
 * Fetches analytics data and renders an interactive task dashboard.
 * In production: connects to Python backend API.
 * For demo: uses mock data.
 */

// ── Mock Data (replace with fetch('/api/dashboard') in production) ──────────
const MOCK_DATA = {
  status_summary: { pending: 2, in_progress: 2, completed: 3, blocked: 1 },
  assignee_workload: [
    { assignee: "alice", total: 2, completed: 2, blocked: 0 },
    { assignee: "bob",   total: 2, completed: 0, blocked: 1 },
    { assignee: "carol", total: 2, completed: 0, blocked: 0 },
    { assignee: "dave",  total: 2, completed: 1, blocked: 0 },
  ],
  all_tasks: [
    { id: 1, title: "Set up CI pipeline",    assignee: "alice", status: "completed",   priority: "high",   due_date: "2025-01-10" },
    { id: 2, title: "Write unit tests",      assignee: "bob",   status: "in_progress", priority: "high",   due_date: "2025-01-15" },
    { id: 3, title: "Update documentation",  assignee: "carol", status: "pending",     priority: "medium", due_date: "2025-01-20" },
    { id: 4, title: "Fix login bug",         assignee: "alice", status: "completed",   priority: "high",   due_date: "2025-01-08" },
    { id: 5, title: "Design dashboard UI",   assignee: "dave",  status: "in_progress", priority: "medium", due_date: "2025-01-18" },
    { id: 6, title: "Database optimization", assignee: "bob",   status: "blocked",     priority: "high",   due_date: "2025-01-12" },
    { id: 7, title: "Code review sprint 3",  assignee: "carol", status: "pending",     priority: "low",    due_date: "2025-01-25" },
    { id: 8, title: "Deploy to staging",     assignee: "dave",  status: "completed",   priority: "high",   due_date: "2025-01-09" },
  ]
};

// ── Validation ───────────────────────────────────────────────────────────────
const VALID_STATUSES   = ["pending", "in_progress", "completed", "blocked"];
const VALID_PRIORITIES = ["low", "medium", "high"];

function validateTask(task) {
  const errors = [];
  if (!task.title || !task.title.trim()) errors.push("Title is required.");
  if (!VALID_STATUSES.includes(task.status))   errors.push(`Invalid status: ${task.status}`);
  if (!VALID_PRIORITIES.includes(task.priority)) errors.push(`Invalid priority: ${task.priority}`);
  if (!task.assignee || !task.assignee.trim()) errors.push("Assignee is required.");
  return errors;
}

// ── Render ───────────────────────────────────────────────────────────────────
function renderStatusBadge(status) {
  const colors = {
    completed:   "#22c55e",
    in_progress: "#3b82f6",
    pending:     "#f59e0b",
    blocked:     "#ef4444",
  };
  return `<span style="background:${colors[status]||'#888'};color:#fff;padding:2px 8px;border-radius:12px;font-size:0.8em">${status.replace("_"," ")}</span>`;
}

function renderSummaryCards(summary) {
  const container = document.getElementById("summary-cards");
  if (!container) return;
  container.innerHTML = Object.entries(summary).map(([status, count]) => `
    <div class="card">
      <div class="card-count">${count}</div>
      <div class="card-label">${status.replace("_"," ")}</div>
    </div>
  `).join("");
}

function renderTaskTable(tasks) {
  const tbody = document.getElementById("task-tbody");
  if (!tbody) return;
  tbody.innerHTML = tasks.map(t => `
    <tr>
      <td>${t.id}</td>
      <td>${t.title}</td>
      <td>${t.assignee}</td>
      <td>${renderStatusBadge(t.status)}</td>
      <td>${t.priority}</td>
      <td>${t.due_date || "—"}</td>
    </tr>
  `).join("");
}

function renderWorkload(workload) {
  const container = document.getElementById("workload");
  if (!container) return;
  container.innerHTML = workload.map(w => `
    <div class="workload-row">
      <strong>${w.assignee}</strong>
      <span>Total: ${w.total} | Completed: ${w.completed} | Blocked: ${w.blocked}</span>
    </div>
  `).join("");
}

// ── Filter ───────────────────────────────────────────────────────────────────
function filterTasks(tasks, status, assignee) {
  return tasks.filter(t => {
    const matchStatus   = !status   || t.status   === status;
    const matchAssignee = !assignee || t.assignee === assignee;
    return matchStatus && matchAssignee;
  });
}

// ── Init ─────────────────────────────────────────────────────────────────────
async function loadDashboard() {
  // In production, replace with: const data = await fetch('/api/dashboard').then(r=>r.json());
  const data = MOCK_DATA;

  renderSummaryCards(data.status_summary);
  renderTaskTable(data.all_tasks);
  renderWorkload(data.assignee_workload);

  document.getElementById("filter-status")?.addEventListener("change", e => {
    renderTaskTable(filterTasks(data.all_tasks, e.target.value, document.getElementById("filter-assignee")?.value));
  });
  document.getElementById("filter-assignee")?.addEventListener("change", e => {
    renderTaskTable(filterTasks(data.all_tasks, document.getElementById("filter-status")?.value, e.target.value));
  });
}

document.addEventListener("DOMContentLoaded", loadDashboard);

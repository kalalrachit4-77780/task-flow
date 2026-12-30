import { useMemo, useState, type FormEvent } from "react";
import {
  Activity,
  ArrowDown,
  ArrowDownUp,
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  Bell,
  CalendarDays,
  Check,
  CheckCheck,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleHelp,
  Clock3,
  Command,
  FileText,
  Filter,
  FolderKanban,
  LayoutDashboard,
  ListTodo,
  Menu,
  MessageCircle,
  MoreHorizontal,
  Paperclip,
  Plus,
  Search,
  Send,
  Settings,
  ShieldCheck,
  Sparkles,
  Users,
  X,
} from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
} from "recharts";

type Status = "To do" | "In progress" | "Completed";
type Priority = "High" | "Medium" | "Low";
type Task = {
  id: string;
  title: string;
  project: string;
  projectColor: string;
  assignee: string;
  initials: string;
  avatar: string;
  priority: Priority;
  due: string;
  status: Status;
  comments: number;
  attachments: number;
  description: string;
};
type Project = {
  name: string;
  category: string;
  color: string;
  progress: number;
  tasks: number;
  due: string;
  members: string[];
};
type Comment = { author: string; initials: string; avatar: string; text: string; time: string };

const initialTasks: Task[] = [
  { id: "ORB-142", title: "Finalize onboarding flow wireframes", project: "Website redesign", projectColor: "violet", assignee: "Olivia Rhye", initials: "OR", avatar: "rose", priority: "High", due: "Today", status: "In progress", comments: 4, attachments: 2, description: "Wrap up the welcome, workspace setup, and invite teammates screens. Share the updated prototype with engineering before handoff." },
  { id: "ORB-139", title: "Review Q3 campaign concepts", project: "Product launch", projectColor: "blue", assignee: "Phoenix Baker", initials: "PB", avatar: "amber", priority: "High", due: "Today", status: "To do", comments: 2, attachments: 1, description: "Review the three creative directions and leave feedback on the campaign board." },
  { id: "ORB-138", title: "Update component documentation", project: "Website redesign", projectColor: "violet", assignee: "Lana Steiner", initials: "LS", avatar: "purple", priority: "Medium", due: "Tomorrow", status: "In progress", comments: 3, attachments: 0, description: "Document the latest button, input, and navigation patterns in the shared component library." },
  { id: "ORB-135", title: "Set up analytics events", project: "Mobile app", projectColor: "green", assignee: "Demi Wilkinson", initials: "DW", avatar: "teal", priority: "Medium", due: "Jan 2", status: "To do", comments: 1, attachments: 0, description: "Add the onboarding events and confirm the event payloads with the product team." },
  { id: "ORB-132", title: "Prepare sprint retrospective", project: "Product launch", projectColor: "blue", assignee: "Candice Wu", initials: "CW", avatar: "cyan", priority: "Low", due: "Jan 3", status: "Completed", comments: 5, attachments: 1, description: "Collect team notes and prepare a short agenda for Friday's retrospective." },
  { id: "ORB-128", title: "QA checkout on mobile", project: "Mobile app", projectColor: "green", assignee: "Natali Craig", initials: "NC", avatar: "pink", priority: "High", due: "Jan 4", status: "In progress", comments: 2, attachments: 0, description: "Test the updated checkout experience on supported mobile screen sizes." },
  { id: "ORB-126", title: "Publish updated brand guidelines", project: "Brand refresh", projectColor: "orange", assignee: "Drew Cano", initials: "DC", avatar: "orange", priority: "Low", due: "Jan 6", status: "To do", comments: 0, attachments: 2, description: "Export and publish the approved brand guidelines to the team workspace." },
];

const projects: Project[] = [
  { name: "Website redesign", category: "Design", color: "violet", progress: 72, tasks: 18, due: "Jan 09, 2027", members: ["OR", "LS", "PB", "CW"] },
  { name: "Product launch", category: "Marketing", color: "blue", progress: 48, tasks: 24, due: "Jan 18, 2027", members: ["PB", "CW", "NC", "DC"] },
  { name: "Mobile app", category: "Engineering", color: "green", progress: 84, tasks: 32, due: "Jan 22, 2027", members: ["DW", "NC", "OR", "LS"] },
  { name: "Brand refresh", category: "Design", color: "orange", progress: 36, tasks: 12, due: "Jan 30, 2027", members: ["DC", "OR", "CW"] },
];

const chartData = [
  { day: "Mon", done: 16, created: 12 },
  { day: "Tue", done: 24, created: 18 },
  { day: "Wed", done: 20, created: 24 },
  { day: "Thu", done: 36, created: 26 },
  { day: "Fri", done: 32, created: 36 },
  { day: "Sat", done: 46, created: 31 },
  { day: "Sun", done: 42, created: 43 },
];

const people = [
  { name: "Olivia Rhye", initials: "OR", color: "rose" },
  { name: "Phoenix Baker", initials: "PB", color: "amber" },
  { name: "Lana Steiner", initials: "LS", color: "purple" },
  { name: "Demi Wilkinson", initials: "DW", color: "teal" },
  { name: "Candice Wu", initials: "CW", color: "cyan" },
  { name: "Natali Craig", initials: "NC", color: "pink" },
  { name: "Drew Cano", initials: "DC", color: "orange" },
];

const startingComments: Record<string, Comment[]> = {
  "ORB-142": [
    { author: "Olivia Rhye", initials: "OR", avatar: "rose", text: "The updated invite step is ready for a final look. I kept it nice and simple.", time: "10:42 AM" },
    { author: "Lana Steiner", initials: "LS", avatar: "purple", text: "Looks great! The empty state feels much clearer now.", time: "11:08 AM" },
    { author: "Phoenix Baker", initials: "PB", avatar: "amber", text: "Agree. Small note: we should link the help article from this step.", time: "11:26 AM" },
  ],
};

const navItems = [
  { label: "Overview", icon: LayoutDashboard },
  { label: "Projects", icon: FolderKanban },
  { label: "My tasks", icon: ListTodo, count: "8" },
  { label: "Team", icon: Users },
  { label: "Reports", icon: Activity },
];

function readTasks(): Task[] {
  try {
    const saved = localStorage.getItem("orbit-tasks");
    if (!saved) return initialTasks;
    const parsed: unknown = JSON.parse(saved);
    if (Array.isArray(parsed) && parsed.every((task) => typeof task.id === "string" && typeof task.title === "string")) {
      return parsed as Task[];
    }
    return initialTasks;
  } catch {
    return initialTasks;
  }
}

function App() {
  const [tasks, setTasks] = useState<Task[]>(readTasks);
  const [activeNav, setActiveNav] = useState("Overview");
  const [boardFilter, setBoardFilter] = useState<"All tasks" | "My tasks">("All tasks");
  const [search, setSearch] = useState("");
  const [showCreate, setShowCreate] = useState(false);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [comments, setComments] = useState<Record<string, Comment[]>>(startingComments);
  const [commentDraft, setCommentDraft] = useState("");
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [mobileSidebar, setMobileSidebar] = useState(false);
  const [toast, setToast] = useState("");
  const [filterPriority, setFilterPriority] = useState("All priorities");

  const filteredTasks = useMemo(() => tasks.filter((task) => {
    const matchesSearch = `${task.title} ${task.id} ${task.project} ${task.assignee}`.toLowerCase().includes(search.toLowerCase());
    const matchesOwner = boardFilter === "All tasks" || task.assignee === "Olivia Rhye";
    const matchesPriority = filterPriority === "All priorities" || task.priority === filterPriority;
    return matchesSearch && matchesOwner && matchesPriority;
  }), [tasks, search, boardFilter, filterPriority]);

  function updateTasks(next: Task[]) {
    setTasks(next);
    localStorage.setItem("orbit-tasks", JSON.stringify(next));
  }

  function notify(message: string) {
    setToast(message);
    window.setTimeout(() => setToast(""), 2600);
  }

  function addTask(task: Task) {
    updateTasks([task, ...tasks]);
    setShowCreate(false);
    notify("Task added to your workspace");
  }

  function changeStatus(taskId: string, direction: -1 | 1) {
    const statuses: Status[] = ["To do", "In progress", "Completed"];
    updateTasks(tasks.map((task) => task.id === taskId
      ? { ...task, status: statuses[Math.min(2, Math.max(0, statuses.indexOf(task.status) + direction))] }
      : task));
    if (selectedTask?.id === taskId) {
      const current = tasks.find((task) => task.id === taskId);
      if (current) setSelectedTask({ ...current, status: statuses[Math.min(2, Math.max(0, statuses.indexOf(current.status) + direction))] });
    }
  }

  function completeTask(taskId: string) {
    updateTasks(tasks.map((task) => task.id === taskId ? { ...task, status: "Completed" } : task));
    if (selectedTask?.id === taskId) setSelectedTask({ ...selectedTask, status: "Completed" });
  }

  function addComment(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedTask || !commentDraft.trim()) return;
    setComments((existing) => ({
      ...existing,
      [selectedTask.id]: [...(existing[selectedTask.id] ?? []), {
        author: "Olivia Rhye",
        initials: "OR",
        avatar: "rose",
        text: commentDraft.trim(),
        time: "Just now",
      }],
    }));
    setCommentDraft("");
    updateTasks(tasks.map((task) => task.id === selectedTask.id ? { ...task, comments: task.comments + 1 } : task));
    setSelectedTask({ ...selectedTask, comments: selectedTask.comments + 1 });
  }

  const pageTitle = activeNav === "Overview" ? "Good morning, Olivia" : activeNav;

  return (
    <div className="app-shell">
      {mobileSidebar && <button className="mobile-backdrop" aria-label="Close navigation" onClick={() => setMobileSidebar(false)} />}
      <aside className={`sidebar ${mobileSidebar ? "sidebar-open" : ""}`}>
        <div className="brand-row">
          <div className="brand-mark"><span /></div>
          <span className="brand-name">orbit<span className="brand-period">.</span></span>
          <button className="icon-button sidebar-collapse" aria-label="Collapse navigation"><ChevronLeft size={17} /></button>
        </div>
        <button className="workspace-switch" onClick={() => notify("You're viewing the Acme Studio workspace")}>
          <span className="workspace-logo">A</span>
          <span className="workspace-copy"><strong>Acme Studio</strong><small>Workspace</small></span>
          <ChevronDown size={16} className="workspace-chevron" />
        </button>
        <div className="nav-caption">WORKSPACE</div>
        <nav className="main-nav" aria-label="Workspace navigation">
          {navItems.map(({ label, icon: Icon, count }) => (
            <button key={label} className={`nav-link ${activeNav === label ? "nav-link-active" : ""}`} onClick={() => { setActiveNav(label); setMobileSidebar(false); }}>
              <Icon size={18} strokeWidth={1.8} /><span>{label}</span>{count && <span className="nav-count">{count}</span>}
            </button>
          ))}
        </nav>
        <div className="nav-caption projects-caption">YOUR PROJECTS <button aria-label="Add project" onClick={() => notify("Project creation is coming soon")}><Plus size={15} /></button></div>
        <nav className="project-nav" aria-label="Your projects">
          {projects.slice(0, 4).map((project) => (
            <button key={project.name} className="project-nav-link" onClick={() => setActiveNav("Projects")}>
              <span className={`project-dot dot-${project.color}`} />{project.name}<MoreHorizontal size={16} className="project-more" />
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="plan-card">
            <div className="plan-card-icon"><Sparkles size={16} /></div>
            <strong>Make more room</strong>
            <p>Upgrade your plan for unlimited projects and smarter workflows.</p>
            <button onClick={() => notify("Thanks for your interest — plans are coming soon")}>Explore plans <ArrowRight size={14} /></button>
          </div>
          <button className="nav-link settings-link" onClick={() => notify("Workspace settings are coming soon")}><Settings size={18} strokeWidth={1.8} /><span>Settings</span></button>
          <button className="nav-link settings-link" onClick={() => notify("Help center is coming soon")}><CircleHelp size={18} strokeWidth={1.8} /><span>Help & support</span></button>
          <div className="sidebar-user">
            <Avatar initials="OR" color="rose" size="medium" />
            <span className="user-copy"><strong>Olivia Rhye</strong><small>olivia@acme.com</small></span>
            <button className="icon-button" aria-label="Open account menu" onClick={() => setShowProfile(!showProfile)}><MoreHorizontal size={19} /></button>
            {showProfile && <div className="profile-menu"><strong>Workspace role</strong><span><ShieldCheck size={14} /> Admin</span><button onClick={() => { setShowProfile(false); notify("You're signed in as Olivia Rhye"); }}>Manage account</button></div>}
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <button className="icon-button mobile-menu" aria-label="Open navigation" onClick={() => setMobileSidebar(true)}><Menu size={20} /></button>
          <div className="breadcrumbs"><span>Workspace</span><ChevronRight size={14} /><strong>{activeNav}</strong></div>
          <div className="topbar-actions">
            <label className="search-box">
              <Search size={16} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search anything..." aria-label="Search tasks" />
              <span className="search-shortcut"><Command size={12} /> K</span>
            </label>
            <div className="notification-wrap">
              <button className={`icon-button notification-button ${showNotifications ? "is-active" : ""}`} aria-label="Notifications" onClick={() => setShowNotifications(!showNotifications)}><Bell size={19} /><span className="notification-dot" /></button>
              {showNotifications && <div className="notification-popover">
                <div className="popover-heading"><div><strong>Notifications</strong><span>3 new updates</span></div><button onClick={() => notify("All caught up!")}><CheckCheck size={15} /> Mark all read</button></div>
                <NotificationItem initials="LS" color="purple" text={<><b>Lana Steiner</b> mentioned you in <b>Onboarding flow wireframes</b></>} time="12 min ago" />
                <NotificationItem initials="PB" color="amber" text={<><b>Phoenix Baker</b> assigned you a new task</>} time="1 hour ago" />
                <NotificationItem initials="CW" color="cyan" text={<><b>Candice Wu</b> completed a task in Product launch</>} time="3 hours ago" />
                <button className="all-notifications" onClick={() => { setShowNotifications(false); setActiveNav("My tasks"); }}>View all notifications <ArrowRight size={14} /></button>
              </div>}
            </div>
            <button className="top-avatar-button" aria-label="Account options" onClick={() => setShowProfile(!showProfile)}><Avatar initials="OR" color="rose" size="small" /><span className="online-indicator" /></button>
          </div>
        </header>

        <div className="page-container">
          {activeNav === "Overview" || activeNav === "Reports" ? (
            <Dashboard
              pageTitle={pageTitle}
              tasks={filteredTasks}
              allTasks={tasks}
              setShowCreate={setShowCreate}
              setSelectedTask={setSelectedTask}
              setActiveNav={setActiveNav}
              completeTask={completeTask}
              setBoardFilter={setBoardFilter}
              boardFilter={boardFilter}
              filterPriority={filterPriority}
              setFilterPriority={setFilterPriority}
            />
          ) : activeNav === "Projects" ? (
            <ProjectsPage setShowCreate={setShowCreate} />
          ) : activeNav === "My tasks" ? (
            <TasksPage tasks={filteredTasks} setSelectedTask={setSelectedTask} changeStatus={changeStatus} completeTask={completeTask} setShowCreate={setShowCreate} />
          ) : (
            <TeamPage />
          )}
        </div>
      </main>

      {showCreate && <CreateTaskModal onClose={() => setShowCreate(false)} onCreate={addTask} />}
      {selectedTask && <TaskDetail task={selectedTask} comments={comments[selectedTask.id] ?? []} commentDraft={commentDraft} setCommentDraft={setCommentDraft} onComment={addComment} onClose={() => setSelectedTask(null)} onStatusChange={changeStatus} />}
      {toast && <div className="toast"><span className="toast-check"><Check size={14} /></span>{toast}</div>}
    </div>
  );
}

function Avatar({ initials, color, size = "small" }: { initials: string; color: string; size?: "small" | "medium" | "large" }) {
  return <span className={`avatar avatar-${color} avatar-${size}`}>{initials}</span>;
}

function Dashboard({
  pageTitle, tasks, allTasks, setShowCreate, setSelectedTask, setActiveNav, completeTask, setBoardFilter, boardFilter, filterPriority, setFilterPriority,
}: {
  pageTitle: string; tasks: Task[]; allTasks: Task[]; setShowCreate: (show: boolean) => void; setSelectedTask: (task: Task) => void; setActiveNav: (nav: string) => void; completeTask: (id: string) => void; setBoardFilter: (filter: "All tasks" | "My tasks") => void; boardFilter: "All tasks" | "My tasks"; filterPriority: string; setFilterPriority: (priority: string) => void;
}) {
  const completed = allTasks.filter((task) => task.status === "Completed").length;
  const active = allTasks.filter((task) => task.status === "In progress").length;
  const overdue = allTasks.filter((task) => task.due === "Today" && task.status !== "Completed").length;
  const chartTab = useState<"Week" | "Month">("Week");
  return <>
    <section className="welcome-row">
      <div><div className="date-line"><CalendarDays size={14} />{new Intl.DateTimeFormat("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" }).format(new Date())}</div><h1>{pageTitle}<span className="wave">✦</span></h1><p>Here's what's happening with your projects today.</p></div>
      <button className="primary-button" onClick={() => setShowCreate(true)}><Plus size={17} /> Create task</button>
    </section>

    <section className="stats-grid" aria-label="Workspace statistics">
      <StatCard label="Total tasks" value={allTasks.length.toString()} delta="+12.5%" note="vs. last month" icon={<ListTodo size={17} />} tone="purple" trend="up" />
      <StatCard label="In progress" value={active.toString()} delta="+4.2%" note="vs. last month" icon={<Clock3 size={17} />} tone="blue" trend="up" />
      <StatCard label="Completed" value={completed.toString()} delta="+8.1%" note="vs. last month" icon={<Check size={17} />} tone="green" trend="up" />
      <StatCard label="Due today" value={overdue.toString()} delta="Needs attention" note="tasks due today" icon={<CalendarDays size={17} />} tone="orange" trend="flat" />
    </section>

    <section className="overview-grid">
      <div className="surface-card activity-card">
        <div className="card-heading">
          <div><h2>Task activity</h2><p>Track your team's progress over time</p></div>
          <div className="segmented-control">{(["Week", "Month"] as const).map((tab) => <button key={tab} onClick={() => chartTab[1](tab)} className={chartTab[0] === tab ? "segment-active" : ""}>{tab}</button>)}</div>
        </div>
        <div className="chart-legend"><span><i className="legend-dot legend-done" />Tasks completed</span><span><i className="legend-dot legend-created" />Tasks created</span><span className="chart-period">This {chartTab[0].toLowerCase()} <ChevronDown size={13} /></span></div>
        <div className="chart-wrap">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 8, right: 3, left: -21, bottom: 0 }}>
              <defs>
                <linearGradient id="doneFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#7764e8" stopOpacity={0.14} /><stop offset="100%" stopColor="#7764e8" stopOpacity={0} /></linearGradient>
                <linearGradient id="createdFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#40b6a2" stopOpacity={0.1} /><stop offset="100%" stopColor="#40b6a2" stopOpacity={0} /></linearGradient>
              </defs>
              <CartesianGrid stroke="#eef0f4" strokeDasharray="3 5" vertical={false} />
              <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: "#9298a7", fontSize: 11, fontFamily: "DM Sans" }} dy={11} />
              <Tooltip contentStyle={{ borderRadius: 10, border: "1px solid #ececf2", boxShadow: "0 8px 26px #25203b12", fontFamily: "DM Sans", fontSize: 12 }} />
              <Area type="monotone" dataKey="created" stroke="#52bba9" strokeWidth={2} fill="url(#createdFill)" />
              <Area type="monotone" dataKey="done" stroke="#7869e9" strokeWidth={2.2} fill="url(#doneFill)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
        <div className="chart-footer"><span><b>226</b> tasks tracked this week</span><span className="footer-up"><ArrowUpRight size={14} /> 12% <span>vs. last week</span></span></div>
      </div>

      <div className="surface-card project-progress-card">
        <div className="card-heading"><div><h2>Project progress</h2><p>How your projects are moving</p></div><button className="text-icon-button" onClick={() => setActiveNav("Projects")}>View all <ArrowRight size={14} /></button></div>
        <div className="project-progress-list">
          {projects.map((project) => <div className="progress-project" key={project.name}>
            <div className={`project-icon project-icon-${project.color}`}><FolderKanban size={16} /></div>
            <div className="progress-project-copy"><div className="progress-title"><strong>{project.name}</strong><span>{project.progress}%</span></div><div className="progress-track"><span className={`progress-fill fill-${project.color}`} style={{ width: `${project.progress}%` }} /></div><div className="progress-subtitle">{project.tasks} tasks <span>·</span> Due {project.due.split(",")[0]}</div></div>
          </div>)}
        </div>
      </div>
    </section>

    <section className="surface-card task-board-card">
      <div className="board-heading">
        <div><h2>Tasks</h2><p>Stay on top of what needs to get done</p></div>
        <div className="board-actions"><div className="board-tabs">{(["All tasks", "My tasks"] as const).map((tab) => <button key={tab} className={boardFilter === tab ? "board-tab-active" : ""} onClick={() => setBoardFilter(tab)}>{tab}</button>)}</div><label className="priority-filter"><Filter size={14} /><select aria-label="Filter by priority" value={filterPriority} onChange={(event) => setFilterPriority(event.target.value)}><option>All priorities</option><option>High</option><option>Medium</option><option>Low</option></select><ChevronDown size={13} /></label><button className="add-task-small" onClick={() => setShowCreate(true)}><Plus size={15} /> Add task</button></div>
      </div>
      <TaskTable tasks={tasks.slice(0, 5)} setSelectedTask={setSelectedTask} completeTask={completeTask} />
      <button className="view-all-tasks" onClick={() => setActiveNav("My tasks")}>View all tasks <ArrowRight size={14} /></button>
    </section>
  </>;
}

function StatCard({ label, value, delta, note, icon, tone, trend }: { label: string; value: string; delta: string; note: string; icon: React.ReactNode; tone: string; trend: "up" | "flat" }) {
  return <article className="stat-card"><div className="stat-card-top"><span>{label}</span><span className={`stat-icon stat-${tone}`}>{icon}</span></div><div className="stat-value">{value}</div><div className="stat-meta">{trend === "up" && <span className="stat-delta"><ArrowUp size={12} />{delta}</span>}<span className={trend === "flat" ? "attention-text" : "stat-note"}>{trend === "flat" ? delta : note}</span></div></article>;
}

function TaskTable({ tasks, setSelectedTask, completeTask }: { tasks: Task[]; setSelectedTask: (task: Task) => void; completeTask: (id: string) => void }) {
  return <div className="table-scroll"><table className="task-table">
    <thead><tr><th>Task name</th><th>Project</th><th>Assignee</th><th>Priority</th><th>Due date</th><th>Status</th><th aria-label="Actions" /></tr></thead>
    <tbody>{tasks.map((task) => <tr key={task.id}>
      <td><button className="task-name-button" onClick={() => setSelectedTask(task)}><span className="task-check" onClick={(event) => { event.stopPropagation(); if (task.status !== "Completed") completeTask(task.id); }} aria-label="Mark complete">{task.status === "Completed" && <Check size={11} />}</span><span><strong>{task.title}</strong><small>{task.id}</small></span></button></td>
      <td><span className="table-project"><i className={`project-dot dot-${task.projectColor}`} />{task.project}</span></td>
      <td><span className="assignee-cell"><Avatar initials={task.initials} color={task.avatar} />{task.assignee}</span></td>
      <td><PriorityBadge priority={task.priority} /></td>
      <td><span className={`due-date ${task.due === "Today" && task.status !== "Completed" ? "due-today" : ""}`}><CalendarDays size={13} />{task.due}</span></td>
      <td><StatusBadge status={task.status} /></td>
      <td><button className="row-more" aria-label={`Open ${task.id}`} onClick={() => setSelectedTask(task)}><MoreHorizontal size={17} /></button></td>
    </tr>)}</tbody>
  </table>{tasks.length === 0 && <div className="empty-table">No tasks match your search.</div>}</div>;
}

function PriorityBadge({ priority }: { priority: Priority }) {
  return <span className={`priority-badge priority-${priority.toLowerCase()}`}>{priority === "High" ? <ArrowUp size={12} /> : priority === "Medium" ? <ArrowDownUp size={12} /> : <ArrowDown size={12} />}{priority}</span>;
}

function StatusBadge({ status }: { status: Status }) {
  return <span className={`status-badge status-${status.toLowerCase().replace(" ", "-")}`}><i />{status}</span>;
}

function NotificationItem({ initials, color, text, time }: { initials: string; color: string; text: React.ReactNode; time: string }) {
  return <div className="notification-item"><Avatar initials={initials} color={color} /><div><p>{text}</p><span>{time}</span></div><i className="notification-unread" /></div>;
}

function ProjectsPage({ setShowCreate }: { setShowCreate: (show: boolean) => void }) {
  return <><section className="welcome-row page-welcome"><div><div className="date-line"><FolderKanban size={14} /> WORKSPACE</div><h1>Projects</h1><p>Bring your team's best work together.</p></div><button className="primary-button" onClick={() => setShowCreate(true)}><Plus size={17} /> New task</button></section>
    <section className="project-cards-grid">{projects.map((project) => <article className="surface-card project-card" key={project.name}>
      <div className="project-card-top"><span className={`project-icon project-icon-${project.color}`}><FolderKanban size={18} /></span><button className="row-more" aria-label={`${project.name} options`}><MoreHorizontal size={18} /></button></div>
      <span className="project-category">{project.category} project</span><h2>{project.name}</h2><p className="project-card-description">{project.name === "Website redesign" ? "A fresh look and feel for our digital home." : project.name === "Product launch" ? "Everything we're doing to bring our next big idea to market." : project.name === "Mobile app" ? "Make the Acme experience better on the go." : "A more memorable identity for the next chapter."}</p>
      <div className="project-card-progress"><span>Project progress</span><strong>{project.progress}%</strong></div><div className="progress-track project-card-track"><span className={`progress-fill fill-${project.color}`} style={{ width: `${project.progress}%` }} /></div>
      <div className="project-card-bottom"><div className="avatar-stack">{project.members.slice(0, 4).map((member) => { const person = people.find((item) => item.initials === member)!; return <Avatar key={member} initials={member} color={person.color} />; })}<span className="more-members">+2</span></div><span className="project-deadline"><CalendarDays size={13} />{project.due}</span></div>
    </article>)}</section>
    <div className="project-summary"><span><strong>4</strong> active projects</span><span><strong>86</strong> tasks across all projects</span><span><strong>7</strong> team members</span></div>
  </>;
}

function TasksPage({ tasks, setSelectedTask, changeStatus, completeTask, setShowCreate }: { tasks: Task[]; setSelectedTask: (task: Task) => void; changeStatus: (id: string, direction: -1 | 1) => void; completeTask: (id: string) => void; setShowCreate: (show: boolean) => void }) {
  const columns: Status[] = ["To do", "In progress", "Completed"];
  return <><section className="welcome-row page-welcome"><div><div className="date-line"><ListTodo size={14} /> YOUR WORK</div><h1>My tasks</h1><p>A little progress each day adds up.</p></div><span className="task-count-pill">{tasks.length} tasks</span></section>
    <section className="kanban-board">{columns.map((status) => {
      const columnTasks = tasks.filter((task) => task.status === status);
      return <div className="kanban-column" key={status}><div className="kanban-column-heading"><div><span className={`column-dot column-${status.toLowerCase().replace(" ", "-")}`} /><strong>{status}</strong><span className="kanban-count">{columnTasks.length}</span></div><button className="row-more" aria-label={`More ${status} options`}><MoreHorizontal size={18} /></button></div>
        {columnTasks.map((task) => <article className="kanban-task" key={task.id} onClick={() => setSelectedTask(task)}><span className={`project-pill project-pill-${task.projectColor}`}><i className={`project-dot dot-${task.projectColor}`} />{task.project}</span><h3>{task.title}</h3><span className="kanban-task-id">{task.id}</span><div className="kanban-task-bottom"><PriorityBadge priority={task.priority} /><span className={`kanban-due ${task.due === "Today" ? "due-today" : ""}`}><CalendarDays size={13} />{task.due}</span></div><div className="kanban-card-footer"><Avatar initials={task.initials} color={task.avatar} /><span><MessageCircle size={13} />{task.comments}</span><span><Paperclip size={13} />{task.attachments}</span><div className="kanban-move"><button aria-label="Move task backward" onClick={(event) => { event.stopPropagation(); changeStatus(task.id, -1); }}><ChevronLeft size={14} /></button><button aria-label="Move task forward" onClick={(event) => { event.stopPropagation(); changeStatus(task.id, 1); }}><ChevronRight size={14} /></button><button aria-label="Mark task complete" onClick={(event) => { event.stopPropagation(); completeTask(task.id); }}><Check size={13} /></button></div></div></article>)}
        <button className="kanban-add" onClick={() => setShowCreate(true)}><Plus size={15} /> Add a task</button>
      </div>;
    })}</section>
  </>;
}

function TeamPage() {
  return <><section className="welcome-row page-welcome"><div><div className="date-line"><Users size={14} /> WORKSPACE</div><h1>Your team</h1><p>Good things happen when great people work together.</p></div><button className="primary-button" onClick={() => window.alert("Team invitations will be available when account management is connected.")}><Plus size={17} /> Invite member</button></section>
    <section className="surface-card team-card"><div className="team-card-heading"><div><h2>Team members</h2><p>7 people in your workspace</p></div><button className="secondary-button"><Filter size={14} /> Filter</button></div><div className="team-grid">{people.map((person, index) => <article className="team-member-card" key={person.initials}><Avatar initials={person.initials} color={person.color} size="large" /><div className="team-member-main"><strong>{person.name}</strong><span>{index === 0 ? "Admin" : ["Product designer", "Marketing lead", "Product designer", "Product manager", "Engineer", "Brand designer"][index - 1]}</span></div><span className="team-member-status"><i />Active</span><button className="row-more" aria-label={`${person.name} options`}><MoreHorizontal size={18} /></button><div className="member-tasks"><span><ListTodo size={13} />{tasksForMember(person.name)} tasks</span><span>{index === 0 ? "Workspace admin" : "Member"}</span></div></article>)}</div></section>
  </>;
}

function tasksForMember(name: string) {
  return initialTasks.filter((task) => task.assignee === name).length;
}

function CreateTaskModal({ onClose, onCreate }: { onClose: () => void; onCreate: (task: Task) => void }) {
  const [title, setTitle] = useState("");
  const [project, setProject] = useState(projects[0].name);
  const [assignee, setAssignee] = useState(people[0].name);
  const [priority, setPriority] = useState<Priority>("Medium");
  const [due, setDue] = useState("");
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const person = people.find((item) => item.name === assignee)!;
    const selectedProject = projects.find((item) => item.name === project)!;
    onCreate({
      id: `ORB-${Math.floor(143 + Math.random() * 800)}`,
      title: title.trim(),
      project,
      projectColor: selectedProject.color,
      assignee,
      initials: person.initials,
      avatar: person.color,
      priority,
      due: due ? new Date(`${due}T00:00:00`).toLocaleDateString("en-US", { month: "short", day: "numeric" }) : "No date",
      status: "To do",
      comments: 0,
      attachments: 0,
      description: "Add a description to give your teammates more context about this task.",
    });
  }
  return <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}><form className="create-modal" onSubmit={submit}>
    <div className="modal-title-row"><div><span className="modal-eyebrow">YOUR WORKSPACE</span><h2>Create a task</h2><p>Give your team a clear next step.</p></div><button className="icon-button" type="button" aria-label="Close" onClick={onClose}><X size={19} /></button></div>
    <label className="form-field"><span>Task name <b>*</b></span><input autoFocus required maxLength={100} value={title} onChange={(event) => setTitle(event.target.value)} placeholder="e.g. Review project proposal" /></label>
    <div className="form-row"><label className="form-field"><span>Project</span><select value={project} onChange={(event) => setProject(event.target.value)}>{projects.map((item) => <option key={item.name}>{item.name}</option>)}</select></label><label className="form-field"><span>Assignee</span><select value={assignee} onChange={(event) => setAssignee(event.target.value)}>{people.map((item) => <option key={item.name}>{item.name}</option>)}</select></label></div>
    <div className="form-row"><label className="form-field"><span>Priority</span><select value={priority} onChange={(event) => setPriority(event.target.value as Priority)}><option>High</option><option>Medium</option><option>Low</option></select></label><label className="form-field"><span>Due date</span><input type="date" value={due} onChange={(event) => setDue(event.target.value)} /></label></div>
    <div className="modal-actions"><button className="secondary-button" type="button" onClick={onClose}>Cancel</button><button className="primary-button" type="submit"><Plus size={16} /> Create task</button></div>
  </form></div>;
}

function TaskDetail({ task, comments, commentDraft, setCommentDraft, onComment, onClose, onStatusChange }: { task: Task; comments: Comment[]; commentDraft: string; setCommentDraft: (value: string) => void; onComment: (event: FormEvent<HTMLFormElement>) => void; onClose: () => void; onStatusChange: (id: string, direction: -1 | 1) => void }) {
  const direction = task.status === "To do" ? 1 : task.status === "In progress" ? 1 : -1;
  return <div className="detail-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}><aside className="task-detail-panel">
    <div className="detail-top"><span className="detail-task-id">{task.id}</span><div><button className="icon-button" aria-label="More task options"><MoreHorizontal size={19} /></button><button className="icon-button" aria-label="Close task details" onClick={onClose}><X size={19} /></button></div></div>
    <div className="detail-content"><div className="detail-project-label"><i className={`project-dot dot-${task.projectColor}`} />{task.project}</div><h2>{task.title}</h2><p className="detail-description">{task.description}</p>
      <div className="detail-properties"><div className="detail-property"><span>Status</span><button onClick={() => onStatusChange(task.id, direction)}><StatusBadge status={task.status} /><ChevronDown size={13} /></button></div><div className="detail-property"><span>Priority</span><PriorityBadge priority={task.priority} /></div><div className="detail-property"><span>Assignee</span><span className="assignee-cell"><Avatar initials={task.initials} color={task.avatar} />{task.assignee}</span></div><div className="detail-property"><span>Due date</span><span className="due-date"><CalendarDays size={14} />{task.due}</span></div></div>
      <div className="detail-section-title"><h3>Attachments</h3><button className="text-icon-button"><Plus size={14} /> Add</button></div>
      {task.attachments > 0 ? <div className="attachment-file"><span className="file-icon"><FileText size={17} /></span><div><strong>Onboarding flow v2.fig</strong><span>Figma document · 2.4 MB</span></div><button className="row-more" aria-label="Attachment options"><MoreHorizontal size={16} /></button></div> : <p className="no-attachments">No files attached yet.</p>}
      <div className="detail-section-title comments-title"><h3>Comments <span>{comments.length}</span></h3><button className="text-icon-button">Oldest first <ChevronDown size={13} /></button></div>
      <div className="comments-list">{comments.map((comment, index) => <div className="comment-item" key={`${comment.time}-${index}`}><Avatar initials={comment.initials} color={comment.avatar} /><div className="comment-content"><div className="comment-author"><strong>{comment.author}</strong><span>{comment.time}</span></div><p>{comment.text}</p></div></div>)}
        {comments.length === 0 && <div className="comments-empty">No comments yet. Start the conversation.</div>}</div>
    </div>
    <form className="comment-form" onSubmit={onComment}><Avatar initials="OR" color="rose" /><div className="comment-input-wrap"><textarea value={commentDraft} onChange={(event) => setCommentDraft(event.target.value)} placeholder="Leave a comment..." rows={2} aria-label="Write a comment" /><div className="comment-input-actions"><button type="button" aria-label="Attach a file" onClick={() => window.alert("File uploads will be available when storage is connected.")}><Paperclip size={16} /></button><button type="submit" className="send-comment" aria-label="Send comment" disabled={!commentDraft.trim()}><Send size={14} /></button></div></div></form>
  </aside></div>;
}

export default App;

/* eslint-disable no-unused-vars */

import React, { useState, useEffect, useMemo } from "react";
import {
  LogOut, List, Calendar as CalIcon, Settings, KanbanSquare, Plus,
  CheckCircle2, Clock, Sun, Moon, Search, X, Pencil
} from "lucide-react";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";

// === AXIOS ===
const api = axios.create({ baseURL: "http://127.0.0.1:8000" });
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("accessToken");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// בלי סלאש בסוף כדי להימנע מ-//
const TASKS_PATH = "/v1/tasks";

/* ---------- Date helpers ---------- */
const toISOorNull = (v) => (v ? new Date(v).toISOString() : null);
const toDateInput = (iso) => {
  if (!iso) return "";
  const d = new Date(iso);
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
};
const isOverdue = (iso) => iso && new Date(iso).setHours(23,59,59,999) < Date.now();
const isDueSoon = (iso) => {
  if (!iso) return false;
  const d = new Date(iso).setHours(23,59,59,999);
  const diff = d - Date.now();
  return diff >= 0 && diff <= 1000*60*60*24*3; // עד 3 ימים קדימה
};

export default function TaskDashboard({ onLogout }) {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [posting, setPosting] = useState(false);
  const [savingSelected, setSavingSelected] = useState(false);
  const [error, setError] = useState(null);

  const [darkMode, setDarkMode] = useState(() => localStorage.getItem("theme") === "dark");
  const [search, setSearch] = useState("");

  // modal צפייה/עריכה
  const [selected, setSelected] = useState(null);

  // modal יצירה
  const [createOpen, setCreateOpen] = useState(false);
  const [createTitle, setCreateTitle] = useState("");
  const [createDesc, setCreateDesc] = useState("");
  const [createDue, setCreateDue] = useState(""); // yyyy-mm-dd

  // טאבים (sidebar)
  const [activeTab, setActiveTab] = useState("dashboard"); // 'dashboard' | 'calendar' | 'kanban' | 'settings'

  const filtered = useMemo(
    () => tasks.filter(t => t.title.toLowerCase().includes(search.toLowerCase())),
    [tasks, search]
  );

  const fetchTasks = async () => {
    setLoading(true);
    try {
      const { data } = await api.get(TASKS_PATH);
      setTasks(data || []);
      setError(null);
    } catch (err) {
      console.error("GET /tasks failed:", err);
      setError("Failed to load tasks, please login again");
      onLogout?.();
    } finally {
      setLoading(false);
    }
  };

  // יצירת משימה חדשה
  const addTask = async () => {
    if (!createTitle.trim() || posting) return;
    setPosting(true);
    try {
      const payload = {
        title: createTitle.trim(),
        description: (createDesc ?? "").trim() || null,
        is_completed: false,
        due_date: toISOorNull(createDue), // חדש
      };
      const { data } = await api.post(TASKS_PATH, payload);
      setTasks((prev) => [data, ...prev]);
      setCreateTitle(""); setCreateDesc(""); setCreateDue("");
      setCreateOpen(false);
      setError(null);
    } catch (err) {
      console.error("[API] POST failed:", err);
      setError(err?.response?.data?.detail || "Failed to add task");
      alert("Add Task failed: " + (err?.response?.status || ""));
    } finally {
      setPosting(false);
    }
  };

  const toggleTask = async (id, nextCompleted) => {
    try {
      await api.patch(`${TASKS_PATH}/${id}`, { is_completed: nextCompleted });
      setTasks((prev) => prev.map(t => (t.id === id ? { ...t, is_completed: nextCompleted } : t)));
      setError(null);
    } catch (err) {
      console.error("PATCH /tasks/{id} failed:", err);
      setError(err?.response?.data?.detail || "Failed to update task");
      alert("Update failed: " + (err?.response?.status || ""));
    }
  };

  const openTask = (task) => setSelected({ ...task });
  const closeTask = () => setSelected(null);

  const saveSelected = async () => {
    if (!selected) return;
    setSavingSelected(true);
    try {
      const { id, title, description, is_completed, due_date } = selected;
      await api.patch(`${TASKS_PATH}/${id}`, {
        title: title?.trim() || "",
        description: (description ?? "").trim() || null,
        is_completed: !!is_completed,
        due_date: toISOorNull(toDateInput(due_date) || null),
      });
      setTasks(prev => prev.map(t => (t.id === id ? {
        ...t, title, description, is_completed, due_date: toISOorNull(toDateInput(due_date) || null)
      } : t)));
      setError(null);
      closeTask();
    } catch (err) {
      console.error("PATCH (save) failed:", err);
      setError(err?.response?.data?.detail || "Failed to save task");
      alert("Save failed: " + (err?.response?.status || ""));
    } finally {
      setSavingSelected(false);
    }
  };

  const toggleTheme = () => {
    const nv = !darkMode;
    setDarkMode(nv);
    localStorage.setItem("theme", nv ? "dark" : "light");
  };

  useEffect(() => { fetchTasks(); }, []);

  if (loading) {
    return (
      <div className={`flex h-screen flex-col items-center justify-center ${darkMode ? "bg-gray-900 text-gray-200" : "bg-gray-100 text-gray-800"}`}>
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 1.0, ease: "linear" }}
          className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full mb-4"
        />
        <p className="text-lg font-semibold">Loading your tasks...</p>
      </div>
    );
  }

  return (
    <div className={`flex h-screen font-sans transition-colors duration-500 ${darkMode ? "bg-gray-900 text-gray-100" : "bg-gray-50 text-gray-800"}`}>
      {/* Sidebar */}
      <motion.aside
        initial={{ x: -80, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        className={`w-64 p-6 flex flex-col justify-between shadow-xl backdrop-blur-md ${
          darkMode ? "bg-gray-800/80" : "bg-white/80 border-r"
        }`}
      >
        <div>
          <h2 className={`text-2xl font-extrabold mb-6 ${darkMode ? "text-indigo-400" : "text-indigo-700"}`}>TaskFlow</h2>
          <nav className="space-y-3">
            <NavItem
              icon={<List />} label="Dashboard" active={activeTab==="dashboard"} dark={darkMode}
              onClick={() => setActiveTab("dashboard")}
            />
            <NavItem
              icon={<KanbanSquare />} label="Kanban" active={activeTab==="kanban"} dark={darkMode}
              onClick={() => setActiveTab("kanban")}
            />
            <NavItem
              icon={<CalIcon />} label="Calendar" active={activeTab==="calendar"} dark={darkMode}
              onClick={() => setActiveTab("calendar")}
            />
            <NavItem
              icon={<Settings />} label="Settings" active={activeTab==="settings"} dark={darkMode}
              onClick={() => setActiveTab("settings")}
            />
          </nav>
        </div>
        <button
          type="button"
          onClick={onLogout}
          className={`flex items-center gap-2 font-medium mt-8 rounded-lg p-2 transition-colors ${
            darkMode ? "text-red-400 hover:text-red-500 hover:bg-gray-700" : "text-red-600 hover:text-red-700 hover:bg-gray-100"
          }`}
        >
          <LogOut size={18} /> Logout
        </button>
      </motion.aside>

      {/* Main */}
      <main className="flex-1 flex flex-col overflow-hidden relative">
        {/* Top bar */}
        <header className={`sticky top-0 z-20 flex items-center justify-between px-8 py-4 shadow-md backdrop-blur-md ${darkMode ? "bg-gray-800/80" : "bg-white/70"}`}>
          <div className="flex items-center gap-3 w-1/2">
            <Search className="text-gray-400" size={18} />
            <input
              type="text"
              placeholder="Search tasks..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter") e.currentTarget.blur(); }}
              className={`w-full bg-transparent outline-none ${darkMode ? "text-gray-100 placeholder-gray-400" : "text-gray-800 placeholder-gray-500"}`}
            />
          </div>
          <div className="flex items-center gap-3">
            <motion.button
              type="button"
              whileTap={{ scale: 0.95 }}
              onClick={toggleTheme}
              className={`p-2 rounded-full shadow ${darkMode ? "bg-gray-700 text-yellow-300 hover:bg-gray-600" : "bg-gray-200 text-indigo-600 hover:bg-gray-300"}`}
              style={{ borderRadius: "9999px" }}
            >
              {darkMode ? <Sun size={20} /> : <Moon size={20} />}
            </motion.button>

            {/* NEW TASK – פותח מודל יצירה */}
            <motion.button
              type="button"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => setCreateOpen(true)}
              disabled={posting}
              className={`px-4 py-2 text-white shadow-lg bg-gradient-to-r from-indigo-500 to-purple-600 ${posting ? "opacity-60 cursor-not-allowed" : ""} rounded-full`}
              style={{ borderRadius: "9999px" }}
            >
              <span className="flex items-center gap-2"><Plus size={16}/> New Task</span>
            </motion.button>
          </div>
        </header>

        {/* Content */}
        <div className="flex-1 overflow-y-auto px-10 py-8">

          {activeTab === "calendar" && (
            <div className={`mb-8 p-5 rounded-2xl shadow-lg border ${darkMode ? "bg-gray-800 border-gray-700" : "bg-white border-gray-200"}`}>
              <h3 className={`text-lg font-semibold mb-3 flex items-center gap-2 ${darkMode ? "text-indigo-300" : "text-indigo-700"}`}>
                <CalIcon size={18}/> Calendar
              </h3>
              <Calendar tasks={tasks} dark={darkMode} />
            </div>
          )}

          {activeTab === "dashboard" && (
            <>
              {error && (
                <div className={`mb-6 border p-3 rounded-lg text-sm ${darkMode ? "bg-red-900/40 border-red-700 text-red-300" : "bg-red-100 border-red-300 text-red-700"}`}>
                  {error}
                </div>
              )}

              {/* Stats */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
                <Stat title="Total Tasks" value={tasks.length} icon={<List />} color="text-indigo-400" dark={darkMode} />
                <Stat title="Completed" value={tasks.filter(t => t.is_completed).length} icon={<CheckCircle2 />} color="text-green-400" dark={darkMode} />
                <Stat title="Pending" value={tasks.filter(t => !t.is_completed).length} icon={<Clock />} color="text-yellow-400" dark={darkMode} />
              </div>

              {/* Tasks */}
              <div className={`p-6 rounded-2xl shadow-lg border ${darkMode ? "bg-gray-800 border-gray-700" : "bg-white border-gray-200"}`}>
                <h2 className={`text-xl font-semibold mb-4 ${darkMode ? "text-indigo-300" : "text-indigo-700"}`}>My Tasks</h2>
                <div className="space-y-2 max-h-[65vh] overflow-auto">
                  <AnimatePresence>
                    {filtered.map((task) => (
                      <motion.div
                        key={task.id}
                        initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }}
                        className={`flex items-center justify-between rounded-lg p-3 border transition-colors cursor-pointer ${
                          darkMode ? "bg-gray-700 hover:bg-gray-600 border-gray-600" : "bg-gray-100 hover:bg-gray-200 border-gray-200"
                        }`}
                      >
                        <div onClick={() => openTask(task)} className="flex items-center gap-3">
                          <Pencil size={16} className={darkMode ? "text-gray-300" : "text-gray-500"} />
                          <div className="flex items-center gap-3">
                            <p className={`font-medium ${task.is_completed ? "line-through text-gray-400" : darkMode ? "text-gray-100" : "text-gray-800"}`}>
                              {task.title}
                            </p>
                            {/* תגית due */}
                            {task.due_date && (
                              <span className={`px-2 py-0.5 text-xs rounded-full ${
                                isOverdue(task.due_date) ? "bg-red-500/15 text-red-600"
                                  : isDueSoon(task.due_date) ? "bg-yellow-500/15 text-yellow-700"
                                  : "bg-blue-500/15 text-blue-700"
                              }`}>
                                {toDateInput(task.due_date)}
                              </span>
                            )}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={(e) => { e.stopPropagation(); toggleTask(task.id, !task.is_completed); }}
                          className={`px-3 py-1 text-xs rounded-full font-medium ${
                            task.is_completed ? "bg-green-500/20 text-green-700" : "bg-yellow-500/20 text-yellow-700"
                          }`}
                          style={{ borderRadius: "9999px" }}
                        >
                          {task.is_completed ? "Done" : "Pending"}
                        </button>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              </div>
            </>
          )}

          {activeTab === "kanban" && (
            <div className={`p-6 rounded-2xl shadow-lg border ${darkMode ? "bg-gray-800 border-gray-700" : "bg-white border-gray-200"}`}>
              <p className="opacity-70">Kanban view – coming next 🚧</p>
            </div>
          )}

          {activeTab === "settings" && (
            <div className={`p-6 rounded-2xl shadow-lg border ${darkMode ? "bg-gray-800 border-gray-700" : "bg-white border-gray-200"}`}>
              <p className="opacity-70">Settings – coming next ⚙️</p>
            </div>
          )}
        </div>
      </main>

      {/* ===== MODALS ===== */}

      {/* Modal יצירת משימה */}
      <AnimatePresence>
        {createOpen && (
          <motion.div className="fixed inset-0 z-50 flex items-center justify-center"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="absolute inset-0 bg-black/40" onClick={() => setCreateOpen(false)} />
            <motion.div
              initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 30, opacity: 0 }}
              className={`relative w-[520px] max-w-[92vw] rounded-2xl shadow-2xl border p-6 ${
                darkMode ? "bg-gray-800 border-gray-700" : "bg-white border-gray-200"
              }`}
            >
              <button type="button" onClick={() => setCreateOpen(false)} className={`absolute right-3 top-3 p-1 rounded-full ${darkMode ? "hover:bg-gray-700" : "hover:bg-gray-100"}`}>
                <X size={18} />
              </button>
              <h3 className={`text-xl font-semibold mb-4 ${darkMode ? "text-indigo-300" : "text-indigo-700"}`}>Create Task</h3>

              <label className="text-sm block mb-1 opacity-80">Title</label>
              <input
                className={`w-full mb-3 rounded-lg p-2 outline-none focus:ring-2 ${
                  darkMode ? "bg-gray-700 border border-gray-600 focus:ring-indigo-500" : "bg-gray-100 border border-gray-300 focus:ring-indigo-400"
                }`}
                value={createTitle}
                onChange={(e) => setCreateTitle(e.target.value)}
                onKeyDown={(e)=>{ if(e.key==='Enter') addTask(); }}
              />

              <label className="text-sm block mb-1 opacity-80">Description</label>
              <textarea
                rows={3}
                className={`w-full mb-3 rounded-lg p-2 resize-y outline-none focus:ring-2 ${
                  darkMode ? "bg-gray-700 border border-gray-600 focus:ring-indigo-500" : "bg-gray-100 border-gray-300 focus:ring-indigo-400"
                }`}
                value={createDesc}
                onChange={(e) => setCreateDesc(e.target.value)}
              />

              <label className="text-sm block mb-1 opacity-80">Due date</label>
              <input
                type="date"
                className={`w-max mb-4 rounded-lg p-2 outline-none focus:ring-2 ${
                  darkMode ? "bg-gray-700 border border-gray-600 focus:ring-indigo-500" : "bg-gray-100 border-gray-300 focus:ring-indigo-400"
                }`}
                value={createDue}
                onChange={(e)=> setCreateDue(e.target.value)}
              />

              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setCreateOpen(false)} className={`px-4 py-2 rounded-lg ${darkMode ? "bg-gray-700 hover:bg-gray-600" : "bg-gray-200 hover:bg-gray-300"}`}>
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={addTask}
                  disabled={posting || !createTitle.trim()}
                  className={`px-4 py-2 rounded-lg text-white ${posting || !createTitle.trim() ? "opacity-60 cursor-not-allowed" : ""} bg-gradient-to-r from-indigo-500 to-purple-600`}
                >
                  Create
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Modal עריכת משימה */}
      <AnimatePresence>
        {selected && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          >
            <div className="absolute inset-0 bg-black/40" onClick={closeTask} />
            <motion.div
              initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 30, opacity: 0 }}
              className={`relative w-[520px] max-w-[92vw] rounded-2xl shadow-2xl border p-6 ${
                darkMode ? "bg-gray-800 border-gray-700" : "bg-white border-gray-200"
              }`}
            >
              <button type="button" onClick={closeTask} className={`absolute right-3 top-3 p-1 rounded-full ${darkMode ? "hover:bg-gray-700" : "hover:bg-gray-100"}`}>
                <X size={18} />
              </button>
              <h3 className={`text-xl font-semibold mb-4 ${darkMode ? "text-indigo-300" : "text-indigo-700"}`}>Task Details</h3>

              <label className="text-sm block mb-1 opacity-80">Title</label>
              <input
                className={`w-full mb-3 rounded-lg p-2 outline-none focus:ring-2 ${
                  darkMode ? "bg-gray-700 border border-gray-600 focus:ring-indigo-500" : "bg-gray-100 border-gray-300 focus:ring-indigo-400"
                }`}
                value={selected.title}
                onChange={(e) => setSelected(s => ({ ...s, title: e.target.value }))}
              />

              <label className="text-sm block mb-1 opacity-80">Description</label>
              <textarea
                rows={3}
                className={`w-full mb-3 rounded-lg p-2 resize-y outline-none focus:ring-2 ${
                  darkMode ? "bg-gray-700 border border-gray-600 focus:ring-indigo-500" : "bg-gray-100 border-gray-300 focus:ring-indigo-400"
                }`}
                value={selected.description ?? ""}
                onChange={(e) => setSelected(s => ({ ...s, description: e.target.value }))}
              />

              <label className="text-sm block mb-1 opacity-80">Due date</label>
              <input
                type="date"
                className={`w-max mb-4 rounded-lg p-2 outline-none focus:ring-2 ${
                  darkMode ? "bg-gray-700 border border-gray-600 focus:ring-indigo-500" : "bg-gray-100 border-gray-300 focus:ring-indigo-400"
                }`}
                value={toDateInput(selected.due_date)}
                onChange={(e)=> setSelected(s => ({ ...s, due_date: e.target.value ? new Date(e.target.value).toISOString() : null }))}
              />

              <div className="flex items-center justify-between">
                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={!!selected.is_completed}
                    onChange={(e) => setSelected(s => ({ ...s, is_completed: e.target.checked }))}
                  />
                  Completed
                </label>
                <div className="flex gap-2">
                  <button type="button" onClick={closeTask} className={`px-4 py-2 rounded-lg ${darkMode ? "bg-gray-700 hover:bg-gray-600" : "bg-gray-200 hover:bg-gray-300"}`}>
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={saveSelected}
                    disabled={savingSelected}
                    className={`px-4 py-2 rounded-lg text-white ${savingSelected ? "opacity-60 cursor-not-allowed" : ""} bg-gradient-to-r from-indigo-500 to-purple-600`}
                  >
                    Save
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ===== UI bits ===== */
function NavItem({ icon, label, active, dark, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`w-full text-left flex items-center gap-3 px-3 py-2 rounded-lg transition-all ${
        active
          ? (dark ? "bg-indigo-600 text-white" : "bg-indigo-500 text-white")
          : (dark ? "text-gray-300 hover:bg-gray-700" : "text-gray-600 hover:bg-gray-100")
      }`}
    >
      {icon} <span>{label}</span>
    </button>
  );
}

function Stat({ title, value, icon, color, dark }) {
  return (
    <motion.div whileHover={{ scale: 1.03 }} className={`p-5 rounded-2xl shadow-lg border flex items-center justify-between transition-all ${
      dark ? "bg-gray-800 border-gray-700" : "bg-white border-gray-200"
    }`}>
      <div>
        <p className={`text-sm ${dark ? "text-gray-400" : "text-gray-500"}`}>{title}</p>
        <p className={`text-3xl font-bold ${dark ? "text-gray-100" : "text-gray-900"}`}>{value}</p>
      </div>
      <div className={`text-3xl ${color}`}>{icon}</div>
    </motion.div>
  );
}

/* ===== Calendar component ===== */
function Calendar({ tasks, dark }) {
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth()); // 0-11

  const first = new Date(year, month, 1);
  const startDay = first.getDay(); // 0-6
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const map = useMemo(() => {
    const m = {};
    (tasks || []).forEach(t => {
      if (!t.due_date) return;
      const key = toDateInput(t.due_date);
      if (!key) return;
      (m[key] ||= []).push(t);
    });
    return m;
  }, [tasks]);

  const prev = () => {
    const d = new Date(year, month - 1, 1);
    setYear(d.getFullYear()); setMonth(d.getMonth());
  };
  const next = () => {
    const d = new Date(year, month + 1, 1);
    setYear(d.getFullYear()); setMonth(d.getMonth());
  };

  const days = [];
  for (let i = 0; i < startDay; i++) days.push(null);
  for (let d = 1; d <= daysInMonth; d++) days.push(d);

  const monthName = new Date(year, month, 1).toLocaleString("en-US", { month: "long" });

  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <div className={`font-semibold ${dark ? "text-gray-100" : "text-gray-800"}`}>
          {monthName} {year}
        </div>
        <div className="flex gap-2">
          <button onClick={prev} className={`px-2 py-1 rounded ${dark ? "bg-gray-700" : "bg-gray-200"}`}>‹</button>
          <button onClick={next} className={`px-2 py-1 rounded ${dark ? "bg-gray-700" : "bg-gray-200"}`}>›</button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-2 text-xs mb-1 opacity-70">
        {["Sun","Mon","Tue","Wed","Thu","Fri","Sat"].map((d) => <div key={d} className="text-center">{d}</div>)}
      </div>

      <div className="grid grid-cols-7 gap-2">
        {days.map((d, i) => {
          const key = d ? `${year}-${String(month+1).padStart(2,"0")}-${String(d).padStart(2,"0")}` : null;
          const has = key && map[key]?.length;
          return (
            <div key={i} className={`h-20 rounded-lg p-2 border ${dark ? "border-gray-700" : "border-gray-200"} ${d ? "" : "opacity-0"}`}>
              <div className="flex justify-between items-start">
                <span className="text-xs opacity-70">{d || ""}</span>
                {has ? <span className="text-[10px] px-1 rounded-full bg-indigo-500/20 text-indigo-700">{map[key].length}</span> : null}
              </div>
              <div className="mt-1 space-y-0.5 max-h-10 overflow-hidden">
                {has ? map[key].slice(0,2).map(t => (
                  <div key={t.id} className="truncate text-[11px] opacity-80">{t.title}</div>
                )) : null}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useFetch } from "../hooks/useFetch";
import { useFilter } from "../hooks/useFilter";
import { useModal } from "../hooks/useModal";
import {
  TASKS_API_URL,
  createTask,
  patchTask,
  removeTask,
  updateTask,
} from "../services/taskApi";

const TasksCtx = createContext(null);
const FiltersCtx = createContext(null);
const NotificationsCtx = createContext(null);

const STORAGE_KEY = "task_manager_tasks_v1";
const SOUND_KEY = "task_manager_sound_enabled_v1";

function safeParse(raw, fallback) {
  try {
    const value = JSON.parse(raw);
    return Array.isArray(value) ? value : fallback;
  } catch {
    return fallback;
  }
}

function loadLocalTasks() {
  const raw = localStorage.getItem(STORAGE_KEY);
  return raw ? safeParse(raw, []) : [];
}

function buildTask({ title, date, category, description, tags }) {
  const cleanTitle = title.trim();
  if (!cleanTitle) return null;

  return {
    id: crypto.randomUUID(),
    title: cleanTitle,
    date: date || "",
    category: (category || "Medium").trim() || "Medium",
    description: description || "",
    tags: tags || [],
    done: false,
    reminded: false,
    createdAt: Date.now(),
  };
}

export function TaskProvider({ children }) {
  const [tasks, setTasks] = useState(loadLocalTasks);
  const [mutationError, setMutationError] = useState(null);
  const {
    data: apiTasks,
    loading: tasksLoading,
    error: fetchError,
    refetch: refetchTasks,
  } = useFetch(TASKS_API_URL);

  useEffect(() => {
    if (Array.isArray(apiTasks)) {
      // The fetched API state hydrates the editable Context state.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setTasks(apiTasks);
    }
  }, [apiTasks]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  }, [tasks]);

  const {
    data: editingTask,
    open: openEdit,
    close: closeEdit,
  } = useModal();

  const addTask = useCallback(async (payload) => {
    const localTask = buildTask(payload);
    if (!localTask) return;

    setMutationError(null);
    try {
      const savedTask = await createTask(localTask);
      setTasks((prev) => [savedTask, ...prev.filter((t) => t.id !== savedTask.id)]);
    } catch (err) {
      setMutationError(err.message);
      setTasks((prev) => [localTask, ...prev]);
    }
  }, []);

  const deleteTask = useCallback(async (id) => {
    const previousTasks = tasks;
    setTasks((prev) => prev.filter((t) => t.id !== id));
    setMutationError(null);

    try {
      await removeTask(id);
    } catch (err) {
      setMutationError(err.message);
      setTasks(previousTasks);
    }
  }, [tasks]);

  const toggleDone = useCallback(async (id) => {
    const task = tasks.find((t) => t.id === id);
    if (!task) return;

    const updated = { ...task, done: !task.done };
    setTasks((prev) => prev.map((t) => (t.id === id ? updated : t)));
    setMutationError(null);

    try {
      await patchTask(id, { done: updated.done });
    } catch (err) {
      setMutationError(err.message);
      setTasks(tasks);
    }
  }, [tasks]);

  const saveEdit = useCallback(async (updated) => {
    const previousTasks = tasks;
    const existing = tasks.find((t) => t.id === updated.id);
    const nextTask = existing
      ? {
          ...existing,
          ...updated,
          reminded: updated.date && updated.date !== existing.date ? false : existing.reminded,
        }
      : updated;

    setTasks((prev) => prev.map((t) => (t.id === updated.id ? nextTask : t)));
    closeEdit();
    setMutationError(null);

    try {
      const savedTask = await updateTask(updated.id, nextTask);
      setTasks((prev) => prev.map((t) => (t.id === savedTask.id ? savedTask : t)));
    } catch (err) {
      setMutationError(err.message);
      setTasks(previousTasks);
    }
  }, [closeEdit, tasks]);

  const apiError = mutationError || fetchError;

  const tasksValue = useMemo(
    () => ({
      tasks,
      tasksLoading,
      tasksError: apiError,
      editingTask,
      addTask,
      deleteTask,
      toggleDone,
      openEdit,
      closeEdit,
      saveEdit,
      refetchTasks,
    }),
    [
      tasks,
      tasksLoading,
      apiError,
      editingTask,
      addTask,
      deleteTask,
      toggleDone,
      openEdit,
      closeEdit,
      saveEdit,
      refetchTasks,
    ]
  );

  const [filters, setFilters] = useState({
    category: "All",
    status: "All",
    sort: "dateAsc",
    tags: [],
  });

  const categories = useMemo(() => {
    const set = new Set(tasks.map((t) => t.category).filter(Boolean));
    const base = ["All", "Low", "Medium", "High"];
    const extra = Array.from(set).filter((c) => !base.includes(c));
    return [...base, ...extra];
  }, [tasks]);

  const availableTags = useMemo(() => {
    const set = new Set();
    tasks.forEach((t) => (t.tags || []).forEach((tag) => set.add(tag)));
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [tasks]);

  const visibleTasks = useFilter(tasks, filters);

  const filtersValue = useMemo(
    () => ({ filters, setFilters, categories, availableTags, visibleTasks }),
    [filters, categories, availableTags, visibleTasks]
  );

  const [notifications, setNotifications] = useState([]);

  const addNotification = useCallback((message, type = "info") => {
    const id = crypto.randomUUID();
    setNotifications((prev) => [...prev, { id, message, type }]);

    setTimeout(() => {
      setNotifications((prev) => prev.filter((n) => n.id !== id));
    }, 3000);
  }, []);

  const removeNotification = useCallback((id) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  }, []);

  const notificationsValue = useMemo(
    () => ({ notifications, addNotification, removeNotification }),
    [notifications, addNotification, removeNotification]
  );

  const [soundEnabled, setSoundEnabled] = useState(() => {
    try {
      const raw = localStorage.getItem(SOUND_KEY);
      if (raw === null) return true;
      return raw === "1";
    } catch {
      return true;
    }
  });

  const soundWarnedRef = useRef(false);

  useEffect(() => {
    try {
      localStorage.setItem(SOUND_KEY, soundEnabled ? "1" : "0");
    } catch {
      // localStorage can be unavailable in restricted browser modes.
    }
  }, [soundEnabled]);

  useEffect(() => {
    const interval = setInterval(() => {
      const now = new Date();

      tasks.forEach((task) => {
        if (!task.date || task.done || task.reminded) return;

        const taskTime = new Date(task.date);
        const diff = taskTime - now;

        if (diff <= 60000 && diff >= 0) {
          addNotification(`Reminder: ${task.title}`, "info");

          if (soundEnabled) {
            const audio = new Audio("/message-sound.mp3");
            audio.play().catch(() => {
              if (!soundWarnedRef.current) {
                soundWarnedRef.current = true;
                setSoundEnabled(false);
                addNotification(
                  "Reminder sound was disabled because the browser blocked autoplay.",
                  "info"
                );
              }
            });
          }

          setTasks((prev) =>
            prev.map((t) =>
              t.id === task.id ? { ...t, reminded: true } : t
            )
          );
          patchTask(task.id, { reminded: true }).catch(() => {});
        }
      });
    }, 10000);

    return () => clearInterval(interval);
  }, [tasks, addNotification, soundEnabled]);

  return (
    <TasksCtx.Provider value={tasksValue}>
      <FiltersCtx.Provider value={filtersValue}>
        <NotificationsCtx.Provider value={notificationsValue}>
          {children}
        </NotificationsCtx.Provider>
      </FiltersCtx.Provider>
    </TasksCtx.Provider>
  );
}

export function useTasks() {
  const ctx = useContext(TasksCtx);
  if (!ctx) throw new Error("useTasks must be used inside TaskProvider");
  return ctx;
}

export function useFilters() {
  const ctx = useContext(FiltersCtx);
  if (!ctx) throw new Error("useFilters must be used inside TaskProvider");
  return ctx;
}

export function useNotifications() {
  const ctx = useContext(NotificationsCtx);
  if (!ctx) throw new Error("useNotifications must be used inside TaskProvider");
  return ctx;
}

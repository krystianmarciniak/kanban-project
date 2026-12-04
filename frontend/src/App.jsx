import { useEffect, useState } from "react";
import {
  getTasks,
  createTaskApi,
  deleteTaskApi,
  updateTaskApi,
} from "./api/tasksApi";
import KanbanBoard from "./components/KanbanBoard";
import TaskForm from "./components/TaskForm";
import LoginScreen from "./components/LoginScreen";
import { logoutApi } from "./api/authApi";
import { roleLabels } from "./data/roles";
import "./index.css";
import "./App.css";

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const saved = localStorage.getItem("currentUser");
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const login = (user, token) => {
    localStorage.setItem("token", token);
    localStorage.setItem("currentUser", JSON.stringify(user));
    setCurrentUser(user);
  };

  const logout = async () => {
    try {
      await logoutApi();
    } catch (error) {
      console.error("Błąd wylogowania:", error);
    }

    localStorage.removeItem("token");
    localStorage.removeItem("currentUser");
    setTasks([]);
    setCurrentUser(null);
  };

  useEffect(() => {
    if (!currentUser) {
      return;
    }

    getTasks()
      .then((data) => {
        setTasks(data);
      })
      .catch((error) => {
        console.error("Błąd pobierania zadań:", error);
      });
  }, [currentUser]);

  const addTask = async (newTask) => {
    try {
      const createdTask = await createTaskApi({
        ...newTask,
        project_id: 1,
        status: "todo",
      });

      setTasks((prev) => [...prev, createdTask]);
    } catch (error) {
      console.error("Błąd dodawania zadania:", error);
    }
  };

  const deleteTask = async (taskId) => {
    if (!window.confirm("Czy na pewno chcesz usunąć to zadanie?")) return;

    try {
      await deleteTaskApi(taskId);

      setTasks((prev) =>
        prev.filter((task) => task.id !== taskId)
      );
    } catch (error) {
      console.error("Błąd usuwania zadania:", error);
      alert("Nie udało się usunąć zadania.");
    }
  };

  const updateTaskStatus = async (taskId, newStatus) => {
    try {
      const task = tasks.find((task) => task.id === taskId);

      if (!task) {
        return;
      }

      const updatedTask = await updateTaskApi(taskId, {
        project_id: task.project_id,
        title: task.title,
        description: task.description,
        status: newStatus,
      });

      setTasks((prev) =>
        prev.map((task) =>
          task.id === taskId ? updatedTask : task
        )
      );
    } catch (error) {
      console.error("Błąd zmiany statusu zadania:", error);
      alert("Nie udało się zmienić statusu zadania.");
    }
  };

  const editTask = async (taskId, taskData) => {
    try {
      const updatedTask = await updateTaskApi(taskId, taskData);

      setTasks((prev) =>
        prev.map((task) => (task.id === taskId ? updatedTask : task))
      );
      return true;
    } catch (error) {
      console.error("Błąd edycji zadania:", error);
      alert("Nie udało się zapisać zmian w zadaniu.");
      return false;
    }
  };

  if (!currentUser) {
    return <LoginScreen onLogin={login} />;
  }

  return (
    <div className="app">
      <header className="app-header">
        <div>
          <h1>Kanban Project</h1>
          <p>Frontend MVP w React</p>
        </div>

        <div className="current-user">
          <span>
            Zalogowano jako <strong>{currentUser.name}</strong>
          </span>
          <span className={`role-badge role-${currentUser.role}`}>
            {roleLabels[currentUser.role] || currentUser.role}
          </span>
          <button type="button" onClick={logout}>
            Wyloguj
          </button>
        </div>
      </header>

      <TaskForm onAddTask={addTask} />

      <KanbanBoard
        tasks={tasks}
        onDeleteTask={deleteTask}
        onDragEndTask={updateTaskStatus}
        onEditTask={editTask}
      />
    </div>
  );
}

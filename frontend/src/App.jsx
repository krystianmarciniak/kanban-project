import { useEffect, useState } from "react";
import {
  getTasks,
  createTaskApi,
  deleteTaskApi,
  updateTaskApi,
} from "./api/tasksApi";
import KanbanBoard from "./components/KanbanBoard";
import TaskForm from "./components/TaskForm";
import "./index.css";
import "./App.css";

export default function App() {
  const [tasks, setTasks] = useState([]);

  useEffect(() => {
    getTasks()
      .then((data) => {
        setTasks(data);
      })
      .catch((error) => {
        console.error("Błąd pobierania zadań:", error);
      });
  }, []);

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
    try {
      await deleteTaskApi(taskId);

      setTasks((prev) =>
        prev.filter((task) => task.id !== taskId)
      );
    } catch (error) {
      console.error("Błąd usuwania zadania:", error);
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
    }
  };

  return (
    <div className="app">
      <header className="app-header">
        <h1>Kanban Project</h1>
        <p>Frontend MVP w React</p>
      </header>

      <TaskForm onAddTask={addTask} />

      <KanbanBoard
        tasks={tasks}
        onDeleteTask={deleteTask}
        onDragEndTask={updateTaskStatus}
      />
    </div>
  );
}
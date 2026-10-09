import { useState } from "react";

const columns = [
  { key: "todo", title: "To Do" },
  { key: "in_progress", title: "In Progress" },
  { key: "done", title: "Done" },
];

const priorityLabels = {
  low: "Niski",
  medium: "Średni",
  high: "Wysoki",
};

export default function KanbanBoard({ tasks, onDeleteTask, onDragEndTask }) {
  const [dragOverColumn, setDragOverColumn] = useState(null);
  const [draggedTaskId, setDraggedTaskId] = useState(null);

  const getTasksByStatus = (status) =>
    tasks.filter((task) => task.status === status);

    const handleDrop = (event, newStatus) => {
      event.preventDefault();
        
      const taskId = Number(event.dataTransfer.getData("taskId"));
        
      if (!taskId) {
        return;
      }
      setDragOverColumn(null);
      setDraggedTaskId(null);
      onDragEndTask(taskId, newStatus);
    };

  return (
    <div className="board">
      {columns.map((column) => {
        const columnTasks = getTasksByStatus(column.key);

        return (
          <section
            className={`column ${
              dragOverColumn === column.key ? "column-drag-over" : ""
            }`}
            key={column.key}
            onDragOver={(event) => {
              event.preventDefault();
              event.dataTransfer.dropEffect = "move";
              setDragOverColumn(column.key);
            }}
            onDragLeave={(event) => {
              const nextElement = event.relatedTarget;

              if (!nextElement || !event.currentTarget.contains(nextElement)) {
                setDragOverColumn(null);
              }
            }}
            onDrop={(event) => handleDrop(event, column.key)}
          >
            <div className="column-header">
              <h2>{column.title}</h2>
              <span>{columnTasks.length}</span>
            </div>

            <div className="column-body">
              {columnTasks.length === 0 && (
                <p className="empty-text">Brak zadań</p>
              )}

              {columnTasks.map((task) => (
                <article
                  className={`task-card ${
                    draggedTaskId === task.id ? "task-card-dragging" : ""
                  }`}
                  draggable
                  onDragStart={(event) => {
                    event.dataTransfer.setData("taskId", task.id.toString());
                    event.dataTransfer.effectAllowed = "move";
                    setDraggedTaskId(task.id);
                  }}
                  onDragEnd={() => {
                    setDragOverColumn(null);
                    setDraggedTaskId(null);
                  }}
                  key={task.id}
                >
                  <div className="task-card-header">
                    <h3>{task.title}</h3>
                  
                    <span
                      className={`priority-badge priority-${task.priority || "medium"}`}
                    >
                      {priorityLabels[task.priority] || "Średni"}
                    </span>
                  </div>
                  
                  <p>{task.description}</p>
                  <small>{task.project?.name}</small>

                  <div className="task-actions">
                    {task.status !== "todo" && (
                      <button onClick={() => onDragEndTask(task.id, "todo")}>
                        Do To Do
                      </button>
                    )}

                    {task.status !== "in_progress" && (
                      <button
                        onClick={() => onDragEndTask(task.id, "in_progress")}
                      >
                        Do In Progress
                      </button>
                    )}

                    {task.status !== "done" && (
                      <button onClick={() => onDragEndTask(task.id, "done")}>
                        Do Done
                      </button>
                    )}

                    <button
                      className="delete-btn"
                      onClick={() => onDeleteTask(task.id)}
                    >
                      Usuń
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
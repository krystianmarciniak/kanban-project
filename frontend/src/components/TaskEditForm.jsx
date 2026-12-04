import { useState } from "react";

export default function TaskEditForm({ task, onSave, onCancel }) {
  const [title, setTitle] = useState(task.title);
  const [description, setDescription] = useState(task.description || "");
  const [priority, setPriority] = useState(task.priority || "medium");
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!title.trim()) {
      return;
    }

    setSaving(true);
    const success = await onSave(task.id, {
      title: title.trim(),
      description: description.trim(),
      priority,
    });

    if (!success) {
      setSaving(false);
    }
  };

  return (
    <form
      className="task-edit-form"
      onSubmit={handleSubmit}
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          onCancel();
        }
      }}
    >
      <input
        type="text"
        value={title}
        onChange={(event) => setTitle(event.target.value)}
        placeholder="Tytuł zadania"
        autoFocus
        required
      />

      <textarea
        value={description}
        onChange={(event) => setDescription(event.target.value)}
        placeholder="Opis zadania"
        rows={3}
      />

      <select
        value={priority}
        onChange={(event) => setPriority(event.target.value)}
      >
        <option value="low">Niski</option>
        <option value="medium">Średni</option>
        <option value="high">Wysoki</option>
      </select>

      <div className="task-actions">
        <button type="submit" className="save-btn" disabled={saving}>
          {saving ? "Zapisywanie..." : "Zapisz"}
        </button>
        <button type="button" onClick={onCancel} disabled={saving}>
          Anuluj
        </button>
      </div>
    </form>
  );
}

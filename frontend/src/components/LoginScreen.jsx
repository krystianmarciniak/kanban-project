import { useState } from "react";
import { loginApi, registerApi, USE_MOCK_AUTH } from "../api/authApi";
import { mockUsers } from "../data/mockUsers";
import { roleLabels } from "../data/roles";

const emptyForm = {
  name: "",
  email: "",
  password: "",
  password_confirmation: "",
};

export default function LoginScreen({ onLogin }) {
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const isRegister = mode === "register";

  const switchMode = (newMode) => {
    setMode(newMode);
    setForm(emptyForm);
    setErrors({});
  };

  const handleChange = (event) => {
    setForm({ ...form, [event.target.name]: event.target.value });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setErrors({});

    try {
      const data = isRegister
        ? await registerApi(form)
        : await loginApi({ email: form.email, password: form.password });

      onLogin(data.user, data.token);
    } catch (error) {
      if (error.response?.status === 422) {
        setErrors(
          error.response.data.errors || {
            general: [error.response.data.message],
          }
        );
      } else if (error.response) {
        setErrors({
          general: [`Błąd serwera (kod ${error.response.status}).`],
        });
      } else {
        setErrors({ general: ["Nie udało się połączyć z serwerem."] });
      }
      setLoading(false);
    }
  };

  const fieldError = (field) =>
    errors[field] && <small className="form-error">{errors[field][0]}</small>;

  return (
    <div className="login-screen">
      <div className="login-card">
        <h1>Kanban Project</h1>

        <div className="auth-tabs">
          <button
            type="button"
            className={!isRegister ? "active" : ""}
            onClick={() => switchMode("login")}
          >
            Logowanie
          </button>
          <button
            type="button"
            className={isRegister ? "active" : ""}
            onClick={() => switchMode("register")}
          >
            Rejestracja
          </button>
        </div>

        <form className="auth-form" onSubmit={handleSubmit}>
          {isRegister && (
            <label>
              Imię i nazwisko
              <input
                type="text"
                name="name"
                value={form.name}
                onChange={handleChange}
                required
              />
              {fieldError("name")}
            </label>
          )}

          <label>
            E-mail
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              required
            />
            {fieldError("email")}
          </label>

          <label>
            Hasło
            <input
              type="password"
              name="password"
              value={form.password}
              onChange={handleChange}
              minLength={isRegister ? 8 : undefined}
              required
            />
            {fieldError("password")}
          </label>

          {isRegister && (
            <label>
              Powtórz hasło
              <input
                type="password"
                name="password_confirmation"
                value={form.password_confirmation}
                onChange={handleChange}
                required
              />
            </label>
          )}

          {fieldError("general")}

          <button type="submit" disabled={loading}>
            {loading
              ? "Proszę czekać..."
              : isRegister
                ? "Zarejestruj się"
                : "Zaloguj się"}
          </button>
        </form>

        {USE_MOCK_AUTH && (
          <div className="mock-hint">
            <strong>Tryb testowy (bez backendu)</strong>
            {mockUsers.map((user) => (
              <span key={user.id}>
                {roleLabels[user.role]}: {user.email} / {user.password}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

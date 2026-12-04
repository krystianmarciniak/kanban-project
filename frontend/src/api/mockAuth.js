import { mockUsers } from "../data/mockUsers";

const STORAGE_KEY = "mockRegisteredUsers";

const validationError = (errors) => {
  const error = new Error("Validation error");
  error.response = {
    status: 422,
    data: { message: Object.values(errors)[0][0], errors },
  };
  return error;
};

const getRegisteredUsers = () => {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
};

const getAllUsers = () => [...mockUsers, ...getRegisteredUsers()];

const toPublicUser = (user) => ({
  id: user.id,
  name: user.name,
  email: user.email,
  role: user.role,
});

const createToken = (user) => `mock-token-${user.id}-${Date.now()}`;

export const login = async ({ email, password }) => {
  const user = getAllUsers().find(
    (item) => item.email === email && item.password === password
  );

  if (!user) {
    throw validationError({ email: ["Nieprawidłowy e-mail lub hasło."] });
  }

  return { user: toPublicUser(user), token: createToken(user) };
};

export const register = async ({
  name,
  email,
  password,
  password_confirmation,
}) => {
  const errors = {};

  if (getAllUsers().some((item) => item.email === email)) {
    errors.email = ["Ten e-mail jest już zajęty."];
  }

  if (password.length < 8) {
    errors.password = ["Hasło musi mieć co najmniej 8 znaków."];
  } else if (password !== password_confirmation) {
    errors.password = ["Hasła nie są takie same."];
  }

  if (Object.keys(errors).length > 0) {
    throw validationError(errors);
  }

  const user = {
    id: Date.now(),
    name,
    email,
    password,
    role: "user",
  };

  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify([...getRegisteredUsers(), user])
  );

  return { user: toPublicUser(user), token: createToken(user) };
};

export const logout = async () => ({ message: "Wylogowano" });

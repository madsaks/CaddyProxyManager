import { AuthProvider } from "react-admin";

const STORAGE_KEY = "caddy-console-token";

export const getAuthHeader = () => {
  const token = localStorage.getItem(STORAGE_KEY);
  return token ? { Authorization: `Bearer ${token}` } : {};
};

const authProvider: AuthProvider = {
  login: async ({ username, password }) => {
    const role = password === "admin" ? "Admin" : "Operator";
    const token = `${role}:${username || "user"}`;
    localStorage.setItem(STORAGE_KEY, token);
    await fetch("/api/status", {
      headers: getAuthHeader(),
    });
  },
  logout: async () => {
    localStorage.removeItem(STORAGE_KEY);
  },
  checkAuth: async () => {
    if (!localStorage.getItem(STORAGE_KEY)) {
      return Promise.reject();
    }
  },
  checkError: async (error) => {
    if (error?.status === 401 || error?.status === 403) {
      localStorage.removeItem(STORAGE_KEY);
      return Promise.reject();
    }
  },
  getPermissions: async () => {
    const token = localStorage.getItem(STORAGE_KEY);
    return token?.split(":")[0] ?? "Viewer";
  },
};

export default authProvider;

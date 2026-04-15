import { create } from "zustand";

export const useAuthStore = create((set) => ({
  token: localStorage.getItem("token"),
  role: localStorage.getItem("role"),
  userId: localStorage.getItem("userId"),
  isAuth: !!localStorage.getItem("token"),

  login: ({ token, role, userId }) => {
    localStorage.setItem("token", token);
    localStorage.setItem("role", role);
    localStorage.setItem("userId", String(userId));
    set({ token, role, userId: String(userId), isAuth: true });
  },

  logout: () => {
    localStorage.clear();
    set({ token: null, role: null, userId: null, isAuth: false });
  },
}));

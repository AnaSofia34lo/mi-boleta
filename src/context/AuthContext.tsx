"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { User, AuthResponse } from "@/types";
import { api } from "@/services/api";
import { getRoleFromToken, mergeUserWithTokenRole } from "@/lib/jwt";
import { useRouter } from "next/navigation";

interface AuthContextType {
  user: User | null;
  loading: boolean;
  isAuthenticated: boolean;
  isAdmin: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const router = useRouter();

  // Load session from localStorage on mount
  useEffect(() => {
    const storedToken = localStorage.getItem("mi_boleta_token");
    const storedUser = localStorage.getItem("mi_boleta_user");

    if (storedToken && storedUser) {
      try {
        const parsed = JSON.parse(storedUser) as User;
        const synced = mergeUserWithTokenRole(parsed, storedToken);
        setUser(synced);
        if (synced.role !== parsed.role) {
          localStorage.setItem("mi_boleta_user", JSON.stringify(synced));
        }
      } catch (e) {
        console.error("Error reading stored user session", e);
        // Session corrupted, clean up
        localStorage.removeItem("mi_boleta_token");
        localStorage.removeItem("mi_boleta_user");
      }
    }
    setLoading(false);
  }, []);

  const login = async (email: string, password: string) => {
    setLoading(true);
    try {
      const response = await api.post<AuthResponse>("/auth/login", { email, password });
      const { token, user: loggedUser } = response.data;
      const userWithRole = mergeUserWithTokenRole(loggedUser, token);

      localStorage.setItem("mi_boleta_token", token);
      localStorage.setItem("mi_boleta_user", JSON.stringify(userWithRole));
      setUser(userWithRole);
      
      router.push("/dashboard");
    } catch (error) {
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const register = async (name: string, email: string, password: string) => {
    setLoading(true);
    try {
      // POST /auth/register
      await api.post<User>("/auth/register", { name, email, password });
      // Redirect to login page upon success
      router.push("/login?registered=true");
    } catch (error) {
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem("mi_boleta_token");
    localStorage.removeItem("mi_boleta_user");
    setUser(null);
    router.push("/login");
  };

  const isAuthenticated = !!user;

  // El rol admin lo define el JWT (firmado en el login por el backend)
  const isAdmin = (() => {
    if (typeof window !== "undefined") {
      const token = localStorage.getItem("mi_boleta_token");
      const roleFromToken = token ? getRoleFromToken(token) : undefined;
      if (roleFromToken) return roleFromToken === "admin";
    }
    return user?.role === "admin";
  })();

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated,
        isAdmin,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

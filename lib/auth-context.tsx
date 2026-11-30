"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { getAssetPath } from "@/lib/asset-path";

export type UserRole = "ADMIN" | "LECTURER";

export interface AuthUser {
  id: string;
  username?: string;
  studentCode?: string;
  fullName: string;
  email: string;
  role: UserRole;
  phone?: string | null;
}

interface AuthContextType {
  user: AuthUser | null;
  role: UserRole | null;
  isLoading: boolean;
  login: (identifier: string, password: string) => Promise<{ success: boolean; message?: string }>;
  logout: () => Promise<void>;
  hasRole: (allowedRoles: UserRole[]) => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const router = useRouter();

  // localStorage is only a UI cache; the signed HttpOnly cookie is authoritative.
  useEffect(() => {
    let active = true;

    const restoreSession = async () => {
      try {
        const response = await fetch(getAssetPath("/api/auth/me"), {
          credentials: "same-origin",
          cache: "no-store",
        });
        const data = await response.json().catch(() => null);
        if (!active) return;

        if (
          response.ok &&
          data?.success &&
          (data.user?.role === "ADMIN" || data.user?.role === "LECTURER")
        ) {
          setUser(data.user);
          localStorage.setItem("vlu_auth_user", JSON.stringify(data.user));
        } else {
          setUser(null);
          localStorage.removeItem("vlu_auth_user");
        }
      } catch {
        if (!active) return;
        setUser(null);
        localStorage.removeItem("vlu_auth_user");
      } finally {
        if (active) setIsLoading(false);
      }
    };

    void restoreSession();
    return () => {
      active = false;
    };
  }, []);

  const login = async (identifier: string, password: string) => {
    setIsLoading(true);
    try {
      const res = await fetch(getAssetPath("/api/auth/login"), {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier: identifier.trim(), password }),
      });

      const data = await res.json();
      if (!data.success) {
        return { success: false, message: data.message || "Đăng nhập thất bại!" };
      }

      setUser(data.user);
      localStorage.setItem("vlu_auth_user", JSON.stringify(data.user));
      return { success: true };
    } catch (err: any) {
      return { success: false, message: "Không thể kết nối máy chủ: " + err.message };
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    try {
      await fetch(getAssetPath("/api/auth/logout"), {
        method: "POST",
        credentials: "same-origin",
      });
    } catch (e) {
    } finally {
      setUser(null);
      localStorage.removeItem("vlu_auth_user");
      router.push("/login");
    }
  };

  const hasRole = useCallback(
    (allowedRoles: UserRole[]) => {
      if (!user) return false;
      return allowedRoles.includes(user.role);
    },
    [user]
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        role: user ? user.role : null,
        isLoading,
        login,
        logout,
        hasRole,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth phải được sử dụng bên trong AuthProvider");
  }
  return context;
}

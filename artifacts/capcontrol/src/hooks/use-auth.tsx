import { createContext, useContext, useEffect, useState } from "react";
import { useLocation } from "wouter";
import { User } from "@workspace/api-client-react";
import { useGetMe, getGetMeQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";

interface AuthContextType {
  token: string | null;
  user: User | null;
  isAdmin: boolean;
  isSupport: boolean;
  isColaborador: boolean;
  isImpersonating: boolean;
  login: (token: string, user: User) => void;
  logout: () => void;
  startImpersonation: (token: string, user: User) => void;
  stopImpersonation: () => void;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem("capcontrol_token"));
  const [isImpersonating, setIsImpersonating] = useState<boolean>(
    () => !!localStorage.getItem("capcontrol_admin_token")
  );
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();

  const { data: user, isLoading, error } = useGetMe({
    query: {
      enabled: !!token,
      queryKey: getGetMeQueryKey(),
      retry: false,
    }
  });

  useEffect(() => {
    if (error) {
      logout();
    }
  }, [error]);

  const login = (newToken: string, newUser: User) => {
    localStorage.setItem("capcontrol_token", newToken);
    setToken(newToken);
    queryClient.setQueryData(getGetMeQueryKey(), newUser);
    setLocation("/");
  };

  const logout = () => {
    localStorage.removeItem("capcontrol_token");
    localStorage.removeItem("capcontrol_admin_token");
    setToken(null);
    setIsImpersonating(false);
    queryClient.clear();
    setLocation("/login");
  };

  const startImpersonation = (newToken: string, newUser: User) => {
    const adminToken = localStorage.getItem("capcontrol_token");
    if (adminToken) {
      localStorage.setItem("capcontrol_admin_token", adminToken);
    }
    localStorage.setItem("capcontrol_token", newToken);
    setToken(newToken);
    setIsImpersonating(true);
    queryClient.setQueryData(getGetMeQueryKey(), newUser);
    setLocation("/");
  };

  const stopImpersonation = () => {
    const adminToken = localStorage.getItem("capcontrol_admin_token");
    if (adminToken) {
      localStorage.setItem("capcontrol_token", adminToken);
      localStorage.removeItem("capcontrol_admin_token");
      setToken(adminToken);
      setIsImpersonating(false);
      queryClient.removeQueries({ queryKey: getGetMeQueryKey() });
      setLocation("/usuarios");
    }
  };

  return (
    <AuthContext.Provider
      value={{
        token,
        user: user || null,
        isAdmin: user?.role === "admin",
        isSupport: user?.role === "suporte",
        isColaborador: user?.role === "colaborador",
        isImpersonating,
        login,
        logout,
        startImpersonation,
        stopImpersonation,
        isLoading: !!token && isLoading,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}


import {
  createContext,
  createElement,
  useState,
  useEffect,
  type ReactNode,
} from "react";

import axios from "axios";
import api from "../services/api";

interface User {
  id: number | string;
  name: string;
  email: string;
}

interface BackendUser {
  id?: number | string;
  first_name?: string;
  name?: string;
  username?: string;
  email?: string;
}

interface AuthResponse {
  access?: string;
  refresh?: string;
  user?: BackendUser;
}

interface AuthContextType {
  user: User | null;
  signUp: (
    name: string,
    email: string,
    password: string
  ) => Promise<boolean>;
  signIn: (
    email: string,
    password: string
  ) => Promise<boolean>;
  signOut: () => void;
  isAuthenticated: boolean;
  isLoading: boolean;
}

interface AuthProviderProps {
  children: ReactNode;
}

interface BackendError {
  email?: string[];
  username?: string[];
  password?: string[];
  detail?: string;
  message?: string;
}

export const AuthContext = createContext<AuthContextType | null>(null);

// Convert backend user data
const normalizeUser = (
  data?: BackendUser | null
): User | null => {
  if (!data?.id) return null;

  return {
    id: data.id,
    name:
      data.first_name ||
      data.name ||
      data.username ||
      data.email ||
      "",
    email: data.email || data.username || "",
  };
};

// Extract API error messages
const getErrorMessage = (
  error: unknown,
  fallback: string,
  registration = false
): string => {
  if (axios.isAxiosError<BackendError>(error)) {
    const data = error.response?.data;

    if (registration) {
      return (
        data?.email?.[0] ||
        data?.username?.[0] ||
        data?.password?.[0] ||
        data?.detail ||
        data?.message ||
        fallback
      );
    }

    return data?.detail || data?.message || fallback;
  }

  return fallback;
};

export function AuthProvider({
  children,
}: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Save authentication tokens
  const saveTokens = (data: AuthResponse) => {
    if (data.access) {
      localStorage.setItem("access", data.access);
    }

    if (data.refresh) {
      localStorage.setItem("refresh", data.refresh);
    }
  };

  // Clear authentication data
  const clearAuth = () => {
    localStorage.removeItem("access");
    localStorage.removeItem("refresh");
    localStorage.removeItem("user");
    setUser(null);
  };

  // Get current user
  const getCurrentUser = async (
    responseUser?: BackendUser | null
  ): Promise<User | null> => {
    if (responseUser?.id) {
      return normalizeUser(responseUser);
    }

    const response = await api.get<{
      user?: BackendUser;
      id?: number | string;
      first_name?: string;
      name?: string;
      username?: string;
      email?: string;
    }>("auth/me/");

    return normalizeUser(response.data.user || response.data);
  };

  // Save user information
  const saveUser = (userData: User | null) => {
    if (!userData?.id) {
      throw new Error("Invalid user information.");
    }

    localStorage.setItem("user", JSON.stringify(userData));
    setUser(userData);
  };

  // Check saved login when app starts
  useEffect(() => {
    const loadUser = async () => {
      const accessToken = localStorage.getItem("access");
      const refreshToken = localStorage.getItem("refresh");

      if (!accessToken && !refreshToken) {
        localStorage.removeItem("user");
        setUser(null);
        setIsLoading(false);
        return;
      }

      try {
        const response = await api.get<{
          user?: BackendUser;
          id?: number | string;
          first_name?: string;
          name?: string;
          username?: string;
          email?: string;
        }>("auth/me/");

        const userData = normalizeUser(
          response.data.user || response.data
        );

        saveUser(userData);
      } catch (error) {
        console.error("Loading user failed:", error);
        clearAuth();
      } finally {
        setIsLoading(false);
      }
    };

    loadUser();
  }, []);

  // Listen for expired sessions
  useEffect(() => {
    const handleSessionExpired = () => {
      clearAuth();
    };

    window.addEventListener(
      "auth:session-expired",
      handleSessionExpired
    );

    return () => {
      window.removeEventListener(
        "auth:session-expired",
        handleSessionExpired
      );
    };
  }, []);

  // Sign Up
  const signUp = async (
    name: string,
    email: string,
    password: string
  ): Promise<boolean> => {
    const normalizedEmail = email.trim().toLowerCase();

    if (!name.trim() || !normalizedEmail || !password) {
      throw new Error("Please fill in all fields.");
    }

    try {
      const response = await api.post<AuthResponse>(
        "auth/register/",
        {
          username: normalizedEmail,
          email: normalizedEmail,
          first_name: name.trim(),
          password,
        }
      );

      const data = response.data;

      saveTokens(data);

      if (!data.access) {
        const loginResponse = await api.post<AuthResponse>(
          "auth/login/",
          {
            email: normalizedEmail,
            password,
          }
        );

        saveTokens(loginResponse.data);

        const userData = await getCurrentUser(
          loginResponse.data.user
        );

        saveUser(userData);
        return true;
      }

      const userData = await getCurrentUser(data.user);

      saveUser(userData);
      return true;
    } catch (error) {
      console.error("Sign up failed:", error);

      throw new Error(
        getErrorMessage(
          error,
          "Registration failed. Please try again.",
          true
        )
      );
    }
  };

  // Sign In
  const signIn = async (
    email: string,
    password: string
  ): Promise<boolean> => {
    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedEmail || !password) {
      throw new Error("Please enter your email and password.");
    }

    try {
      const response = await api.post<AuthResponse>(
        "auth/login/",
        {
          email: normalizedEmail,
          password,
        }
      );

      saveTokens(response.data);

      const userData = await getCurrentUser(response.data.user);

      saveUser(userData);
      return true;
    } catch (error) {
      console.error("Sign in failed:", error);

      clearAuth();

      throw new Error(
        getErrorMessage(
          error,
          "Invalid email or password."
        )
      );
    }
  };

  // Sign Out
  const signOut = () => {
    clearAuth();
  };

  const contextValue: AuthContextType = {
    user,
    signUp,
    signIn,
    signOut,
    isAuthenticated: Boolean(user),
    isLoading,
  };

  return createElement(
    AuthContext.Provider,
    { value: contextValue },
    children
  );
}


import { createContext, useState, useEffect } from "react";

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    try {
      const savedUser = localStorage.getItem("user");

      if (savedUser) {
        setUser(JSON.parse(savedUser));
      }
    } catch (error) {
      console.error("Loading user failed:", error);
      localStorage.removeItem("user");
    } finally {
      setIsLoading(false);
    }
  }, []);

  // ثبت نام
  const signUp = (name, email, password) => {
    const savedUsers = JSON.parse(
      localStorage.getItem("users") || "[]"
    );

    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = savedUsers.find(
      (item) => item.email.toLowerCase() === normalizedEmail
    );

    if (existingUser) {
      return false;
    }

    const newUser = {
      name: name.trim(),
      email: normalizedEmail,
      password,
    };

    savedUsers.push(newUser);

    localStorage.setItem("users", JSON.stringify(savedUsers));

    const userData = {
      name: newUser.name,
      email: newUser.email,
    };

    localStorage.setItem("user", JSON.stringify(userData));
    setUser(userData);

    return true;
  };

  // ورود
  const signIn = (email, password) => {
    const savedUsers = JSON.parse(
      localStorage.getItem("users") || "[]"
    );

    const normalizedEmail = email.trim().toLowerCase();

    const foundUser = savedUsers.find(
      (item) =>
        item.email.toLowerCase() === normalizedEmail &&
        item.password === password
    );

    if (!foundUser) {
      return false;
    }

    const userData = {
      name: foundUser.name,
      email: foundUser.email,
    };

    localStorage.setItem("user", JSON.stringify(userData));
    setUser(userData);

    return true;
  };

  // خروج
  const signOut = () => {
    localStorage.removeItem("user");
    setUser(null);
  };

  const contextValue = {
    user,
    signUp,
    signIn,
    signOut,
    isAuthenticated: Boolean(user),
    isLoading,
  };

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  );
}

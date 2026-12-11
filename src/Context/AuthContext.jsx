
import { createContext, useState, useEffect } from "react";

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // Read saved users safely
  const getSavedUsers = () => {
    try {
      const users = JSON.parse(
        localStorage.getItem("users") || "[]"
      );

      return Array.isArray(users) ? users : [];
    } catch {
      return [];
    }
  };

  // Save users
  const saveUsers = (users) => {
    localStorage.setItem("users", JSON.stringify(users));
  };

  // Normalize email
  const normalizeEmail = (email) => {
    return email.trim().toLowerCase();
  };

  // Generate unique ID
  const generateUserId = () => {
    if (
      typeof crypto !== "undefined" &&
      typeof crypto.randomUUID === "function"
    ) {
      return crypto.randomUUID();
    }

    return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  };

  // Load active user
  useEffect(() => {
    try {
      const savedUser = localStorage.getItem("user");

      if (savedUser) {
        const parsedUser = JSON.parse(savedUser);

        if (!parsedUser.email) {
          throw new Error("Invalid saved user");
        }

        const normalizedEmail = normalizeEmail(
          parsedUser.email
        );

        const savedUsers = getSavedUsers();

        const userIndex = savedUsers.findIndex(
          (item) =>
            item.email &&
            item.email.toLowerCase() === normalizedEmail
        );

        let userId;

        if (userIndex !== -1) {
          const account = savedUsers[userIndex];

          // Always use one consistent ID
          userId =
            account.id ||
            parsedUser.id ||
            `user-${normalizedEmail}`;

          savedUsers[userIndex] = {
            ...account,
            id: userId,
            email: normalizedEmail,
          };

          saveUsers(savedUsers);
        } else {
          userId =
            parsedUser.id || `user-${normalizedEmail}`;
        }

        const userData = {
          id: userId,
          name: parsedUser.name,
          email: normalizedEmail,
        };

        localStorage.setItem(
          "user",
          JSON.stringify(userData)
        );

        setUser(userData);
      }
    } catch (error) {
      console.error("Loading user failed:", error);
      localStorage.removeItem("user");
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Sign Up
  const signUp = (name, email, password) => {
    if (!name.trim() || !email.trim() || !password) {
      return false;
    }

    const savedUsers = getSavedUsers();
    const normalizedEmail = normalizeEmail(email);

    const existingUser = savedUsers.find(
      (item) =>
        item.email &&
        item.email.toLowerCase() === normalizedEmail
    );

    if (existingUser) {
      return false;
    }

    const newUser = {
      id: generateUserId(),
      name: name.trim(),
      email: normalizedEmail,
      password,
    };

    savedUsers.push(newUser);
    saveUsers(savedUsers);

    const userData = {
      id: newUser.id,
      name: newUser.name,
      email: newUser.email,
    };

    localStorage.setItem("user", JSON.stringify(userData));
    setUser(userData);

    return true;
  };

  // Sign In
  const signIn = (email, password) => {
    const savedUsers = getSavedUsers();
    const normalizedEmail = normalizeEmail(email);

    const userIndex = savedUsers.findIndex(
      (item) =>
        item.email &&
        item.email.toLowerCase() === normalizedEmail &&
        item.password === password
    );

    if (userIndex === -1) {
      return false;
    }

    const foundUser = savedUsers[userIndex];

    // Keep the existing ID or create a stable one
    if (!foundUser.id) {
      foundUser.id = `user-${normalizedEmail}`;
    }

    savedUsers[userIndex] = foundUser;
    saveUsers(savedUsers);

    const userData = {
      id: foundUser.id,
      name: foundUser.name,
      email: normalizedEmail,
    };

    localStorage.setItem("user", JSON.stringify(userData));
    setUser(userData);

    return true;
  };

  // Sign Out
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

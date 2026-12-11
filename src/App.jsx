
import { Routes, Route, Navigate } from "react-router-dom";
import { useContext, useEffect } from "react";
import { useSelector } from "react-redux";

import { AuthContext } from "./context/AuthContext";

import SignIn from "./pages/SignIn/SignIn";
import SignUp from "./pages/SignUp/SignUp";
import Dashboard from "./pages/Dashboard/Dashboard";
import TransactionsPage from "./pages/Transactions/TransactionsPage";
import Categories from "./pages/Categories/Categories";
import Reports from "./pages/Reports/Reports";
import Settings from "./pages/Settings/Settings";
import Wallets from "./pages/Wallets/Wallets";
import Reminders from "./pages/Reminders/Reminders";

import Loading from "./components/Loading/Loading";

function App() {
  const { isLoading } = useContext(AuthContext);

  const theme = useSelector((state) => state.ui.theme);

  useEffect(() => {
    document.documentElement.classList.toggle(
      "light-theme",
      theme === "light"
    );
  }, [theme]);

  if (isLoading) {
    return <Loading />;
  }

  return (
    <Routes>
      <Route path="/" element={<Dashboard />} />

      <Route path="/signin" element={<SignIn />} />

      <Route path="/signup" element={<SignUp />} />

      <Route
        path="/transactions"
        element={<TransactionsPage />}
      />

      <Route path="/categories" element={<Categories />} />

      <Route path="/reports" element={<Reports />} />

      <Route path="/settings" element={<Settings />} />

      <Route path="/wallets" element={<Wallets />} />

      <Route path="/reminders" element={<Reminders />} />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;

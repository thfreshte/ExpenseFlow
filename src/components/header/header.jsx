
import { useContext } from "react";
import { useNavigate, Link, useLocation } from "react-router-dom";
import { useDispatch } from "react-redux";

import {
  Bell,
  LogOut,
  Menu,
} from "lucide-react";

import { AuthContext } from "../../context/AuthContext";
import { setSidebarOpen } from "../../redux/slices/uiSlice";

import profileImage from "../../assets/profile.jpg";

function Header() {
  const { user, signOut, isAuthenticated } = useContext(AuthContext);

  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();

  // Page titles and descriptions
  const pageInfo = {
    "/": {
      title: "Dashboard",
      description: "Welcome! Here's your financial overview.",
    },
    "/transactions": {
      title: "Transactions",
      description: "Manage your income and expenses.",
    },
    "/wallets": {
      title: "Wallets",
      description: "Manage your financial accounts.",
    },
    "/reminders": {
      title: "Payment Reminders",
      description: "Manage your recurring payments.",
    },
    "/categories": {
      title: "Categories",
      description: "Organize your transactions.",
    },
    "/reports": {
      title: "Reports",
      description: "Track your financial performance.",
    },
    "/settings": {
      title: "Settings",
      description: "Customize your ExpenseFlow experience.",
    },
  };

  const currentPage = pageInfo[location.pathname] || pageInfo["/"];

  const handleSignOut = () => {
    signOut();
    navigate("/");
  };

  return (
    <header className="w-full min-w-0 flex items-center justify-between gap-2 sm:gap-4 mb-8">

      {/* Mobile Menu + Page Title */}
      <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">

        <button
          type="button"
          onClick={() => dispatch(setSidebarOpen(true))}
          className="md:hidden p-2 rounded-lg bg-surface text-cream hover:bg-coral transition shrink-0"
          aria-label="Open menu"
        >
          <Menu size={23} />
        </button>

        <div className="min-w-0">
          <h1 className="text-lg sm:text-2xl font-bold text-cream truncate">
            {currentPage.title}
          </h1>

          <p className="hidden sm:block text-sm text-muted-blue mt-1 truncate">
            {currentPage.description}
          </p>
        </div>

      </div>

      {/* Header Actions */}
      <div className="flex items-center gap-1 sm:gap-3 shrink-0">

        {/* Notification Icon */}
        <div
          className="relative p-2 rounded-full bg-surface text-cream"
          title="Notifications"
        >
          <Bell size={20} />

          <span className="absolute top-1 right-1 w-2 h-2 bg-coral rounded-full"></span>
        </div>

        {isAuthenticated ? (
          <>
            {/* User Profile */}
            <div className="flex items-center gap-2">

              <img
                src={profileImage}
                alt="User profile"
                className="w-8 h-8 sm:w-10 sm:h-10 rounded-full object-cover shrink-0"
              />

              <div className="hidden sm:block max-w-36">
                <p className="text-sm font-semibold text-cream truncate">
                  {user?.name || user?.email}
                </p>

                <p className="text-xs text-muted-blue">
                  Personal Account
                </p>
              </div>

            </div>

            {/* Sign Out */}
            <button
              type="button"
              onClick={handleSignOut}
              className="flex items-center gap-1 sm:gap-2 text-muted-blue hover:text-coral transition p-2"
              title="Sign Out"
              aria-label="Sign Out"
            >
              <LogOut size={20} />

              <span className="hidden sm:inline text-sm">
                Sign Out
              </span>
            </button>
          </>
        ) : (
          /* Guest Actions */
          <div className="flex items-center gap-2 sm:gap-3">

            <Link
              to="/signin"
              className="text-xs sm:text-sm text-cream hover:text-coral transition whitespace-nowrap"
            >
              Sign In
            </Link>

            <Link
              to="/signup"
              className="bg-coral text-white px-3 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold hover:opacity-90 transition whitespace-nowrap"
            >
              Sign Up
            </Link>

          </div>
        )}

      </div>
    </header>
  );
}

export default Header;

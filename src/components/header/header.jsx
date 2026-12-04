
import { useContext } from "react";
import { useNavigate, Link } from "react-router-dom";

import { Bell, LogOut } from "lucide-react";

import { AuthContext } from "../../context/AuthContext";

import profileImage from "../../assets/profile.jpg";

function Header() {
  const { user, signOut, isAuthenticated } = useContext(AuthContext);

  const navigate = useNavigate();

  const handleSignOut = () => {
    signOut();
    navigate("/");
  };

  return (
    <header className="flex items-center justify-between mb-8">
      <div>
        <h1 className="text-2xl font-bold text-cream">
          Dashboard
        </h1>

        <p className="text-sm text-muted-blue mt-1">
          Welcome! Here's your financial overview.
        </p>
      </div>

      <div className="flex items-center gap-4">

        <div className="relative p-2 rounded-full bg-surface text-cream cursor-pointer">
          <Bell size={20} />
          <span className="absolute top-1 right-1 w-2 h-2 bg-coral rounded-full"></span>
        </div>

        {isAuthenticated ? (
          <>
            <div className="flex items-center gap-3">
              <img
                src={profileImage}
                alt="User profile"
                className="w-10 h-10 rounded-full object-cover"
              />

              <div>
                <p className="text-sm font-semibold text-cream">
                  {user?.name || user?.email}
                </p>

                <p className="text-xs text-muted-blue">
                  Personal Account
                </p>
              </div>
            </div>

            <button
              onClick={handleSignOut}
              className="flex items-center gap-2 text-muted-blue hover:text-coral transition"
              title="Sign Out"
            >
              <LogOut size={20} />
              <span className="text-sm">Sign Out</span>
            </button>
          </>
        ) : (
          <div className="flex items-center gap-3">
            <Link
              to="/signin"
              className="text-sm text-cream hover:text-coral transition"
            >
              Sign In
            </Link>

            <Link
              to="/signup"
              className="bg-coral text-white px-4 py-2 rounded-lg text-sm font-semibold hover:opacity-90 transition"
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

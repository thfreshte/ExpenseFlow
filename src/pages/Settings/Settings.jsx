
import { useSelector, useDispatch } from "react-redux";

import Sidebar from "../../components/Sidebar/Sidebar";
import Header from "../../components/header/header";

import {
  Settings as SettingsIcon,
  Moon,
  Sun,
  Monitor,
} from "lucide-react";

import { setTheme } from "../../redux/slices/uiSlice";

function Settings() {
  const dispatch = useDispatch();

  const theme = useSelector((state) => state.ui.theme);

  const handleThemeChange = (selectedTheme) => {
    dispatch(setTheme(selectedTheme));
  };

  return (
    <div className="min-h-screen bg-background flex">
      <Sidebar />

      <main className="flex-1 p-8">
        <Header />

        <div className="mt-8">
          {/* Page Title */}
          <div className="flex items-center gap-3 mb-6">
            <SettingsIcon size={28} className="text-coral" />

            <h1 className="text-2xl font-bold text-cream">
              Settings
            </h1>
          </div>

          {/* General Settings */}
          <div className="bg-surface p-6 rounded-xl border border-muted-blue/20">
            <p className="text-muted-blue">
              Manage your account and application settings here
            </p>
          </div>

          {/* Appearance Settings */}
          <div className="bg-surface p-6 rounded-xl border border-muted-blue/20 mt-6">
            <div className="flex items-center gap-3 mb-6">
              <Monitor size={22} className="text-coral" />

              <div>
                <h2 className="text-lg font-semibold text-cream">
                  Appearance
                </h2>

                <p className="text-sm text-muted-blue">
                  Choose your preferred theme
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

              {/* Dark Mode */}
              <button
                onClick={() => handleThemeChange("dark")}
                className={`p-5 rounded-xl border-2 transition text-left ${
                  theme === "dark"
                    ? "border-coral bg-background"
                    : "border-muted-blue/20 hover:border-muted-blue"
                }`}
              >
                <div className="flex items-center justify-between mb-4">
                  <Moon size={24} className="text-coral" />

                  {theme === "dark" && (
                    <span className="text-xs text-coral font-semibold">
                      Active
                    </span>
                  )}
                </div>

                <h3 className="text-cream font-semibold">
                  Dark Mode
                </h3>

                <p className="text-sm text-muted-blue mt-1">
                  A dark and comfortable appearance
                </p>
              </button>

              {/* Light Mode */}
              <button
                onClick={() => handleThemeChange("light")}
                className={`p-5 rounded-xl border-2 transition text-left ${
                  theme === "light"
                    ? "border-coral bg-background"
                    : "border-muted-blue/20 hover:border-muted-blue"
                }`}
              >
                <div className="flex items-center justify-between mb-4">
                  <Sun size={24} className="text-coral" />

                  {theme === "light" && (
                    <span className="text-xs text-coral font-semibold">
                      Active
                    </span>
                  )}
                </div>

                <h3 className="text-cream font-semibold">
                  Light Mode
                </h3>

                <p className="text-sm text-muted-blue mt-1">
                  A bright and clean appearance
                </p>
              </button>

            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default Settings;

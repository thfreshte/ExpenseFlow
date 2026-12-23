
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
    <div className="min-h-screen w-full bg-background flex overflow-x-hidden">

      <Sidebar />

      <main className="flex-1 min-w-0 w-full p-3 sm:p-5 md:p-6 xl:p-8">

        <Header />

        <div className="mt-6 sm:mt-8 min-w-0">

          {/* Page Title */}
          <section className="flex items-center gap-3 mb-6 sm:mb-8">

            <div className="p-2 sm:p-3 bg-coral/10 rounded-xl shrink-0">
              <SettingsIcon
                size={24}
                className="text-coral"
              />
            </div>

            <div className="min-w-0">
              <h1 className="text-xl sm:text-2xl font-bold text-cream">
                Settings
              </h1>

              <p className="text-xs sm:text-sm text-muted-blue mt-1">
                Customize your ExpenseFlow experience.
              </p>
            </div>

          </section>

          {/* General Settings */}
          <section className="w-full min-w-0 bg-surface p-4 sm:p-6 rounded-xl border border-muted-blue/20">

            <h2 className="text-base sm:text-lg font-semibold text-cream mb-2">
              General Settings
            </h2>

            <p className="text-sm text-muted-blue leading-relaxed">
              Manage your account and application settings here.
            </p>

          </section>

          {/* Appearance Settings */}
          <section className="w-full min-w-0 bg-surface p-4 sm:p-6 rounded-xl border border-muted-blue/20 mt-5 sm:mt-6">

            <div className="flex items-start gap-3 mb-5 sm:mb-6">

              <div className="p-2 bg-coral/10 rounded-lg shrink-0">
                <Monitor
                  size={22}
                  className="text-coral"
                />
              </div>

              <div className="min-w-0">
                <h2 className="text-base sm:text-lg font-semibold text-cream">
                  Appearance
                </h2>

                <p className="text-xs sm:text-sm text-muted-blue mt-1">
                  Choose your preferred theme.
                </p>
              </div>

            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">

              {/* Dark Mode */}
              <button
                type="button"
                onClick={() => handleThemeChange("dark")}
                aria-pressed={theme === "dark"}
                className={`w-full min-w-0 p-4 sm:p-5 rounded-xl border-2 transition text-left ${
                  theme === "dark"
                    ? "border-coral bg-background"
                    : "border-muted-blue/20 hover:border-muted-blue"
                }`}
              >

                <div className="flex items-center justify-between gap-3 mb-4">

                  <div className="w-10 h-10 rounded-xl bg-coral/10 flex items-center justify-center">
                    <Moon
                      size={22}
                      className="text-coral"
                    />
                  </div>

                  {theme === "dark" && (
                    <span className="text-xs text-coral font-semibold">
                      Active
                    </span>
                  )}

                </div>

                <h3 className="text-sm sm:text-base text-cream font-semibold">
                  Dark Mode
                </h3>

                <p className="text-xs sm:text-sm text-muted-blue mt-2 leading-relaxed">
                  A dark and comfortable appearance.
                </p>

              </button>

              {/* Light Mode */}
              <button
                type="button"
                onClick={() => handleThemeChange("light")}
                aria-pressed={theme === "light"}
                className={`w-full min-w-0 p-4 sm:p-5 rounded-xl border-2 transition text-left ${
                  theme === "light"
                    ? "border-coral bg-background"
                    : "border-muted-blue/20 hover:border-muted-blue"
                }`}
              >

                <div className="flex items-center justify-between gap-3 mb-4">

                  <div className="w-10 h-10 rounded-xl bg-coral/10 flex items-center justify-center">
                    <Sun
                      size={22}
                      className="text-coral"
                    />
                  </div>

                  {theme === "light" && (
                    <span className="text-xs text-coral font-semibold">
                      Active
                    </span>
                  )}

                </div>

                <h3 className="text-sm sm:text-base text-cream font-semibold">
                  Light Mode
                </h3>

                <p className="text-xs sm:text-sm text-muted-blue mt-2 leading-relaxed">
                  A bright and clean appearance.
                </p>

              </button>

            </div>
          </section>

        </div>
      </main>
    </div>
  );
}

export default Settings;

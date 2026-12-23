
import { NavLink } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";

import {
  LayoutDashboard,
  ArrowLeftRight,
  Wallet,
  Tags,
  ChartNoAxesCombined,
  Settings,
  Bell,
  PanelLeftClose,
  PanelLeftOpen,
  X,
} from "lucide-react";

import {
  setSidebarOpen,
  toggleSidebar,
} from "../../redux/slices/uiSlice";

function Sidebar() {
  const isSidebarOpen = useSelector(
    (state) => state.ui.isSidebarOpen
  );

  const dispatch = useDispatch();

  const menuItems = [
    { name: "Dashboard", path: "/", icon: LayoutDashboard },
    { name: "Transactions", path: "/transactions", icon: ArrowLeftRight },
    { name: "Wallets", path: "/wallets", icon: Wallet },
    { name: "Reminders", path: "/reminders", icon: Bell },
    { name: "Categories", path: "/categories", icon: Tags },
    { name: "Reports", path: "/reports", icon: ChartNoAxesCombined },
    { name: "Settings", path: "/settings", icon: Settings },
  ];

  // Close sidebar
  const closeSidebar = () => {
    dispatch(setSidebarOpen(false));
  };

  // Close sidebar only on mobile after navigation
  const handleNavigationClick = () => {
    if (window.innerWidth < 768) {
      closeSidebar();
    }
  };

  return (
    <>
      {/* Mobile overlay */}
      {isSidebarOpen && (
        <button
          type="button"
          onClick={closeSidebar}
          aria-label="Close sidebar overlay"
          className="fixed inset-0 z-40 bg-black/60 md:hidden"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          fixed md:sticky
          top-0 left-0 z-50
          h-screen min-h-screen
          shrink-0
          overflow-y-auto overscroll-contain
          bg-surface
          border-r border-muted-blue/20
          flex flex-col
          transition-all duration-300 ease-in-out

          ${
            isSidebarOpen
              ? "w-64 p-5 translate-x-0"
              : "w-64 p-5 -translate-x-full md:translate-x-0 md:w-20 md:p-3"
          }
        `}
      >
        {/* Logo and Toggle */}
        <div className="mb-10">
          <div
            className={`flex items-center ${
              isSidebarOpen
                ? "justify-between"
                : "justify-center"
            } px-2`}
          >
            {isSidebarOpen && (
              <h1 className="text-xl sm:text-2xl font-bold text-coral whitespace-nowrap">
                ExpenseFlow
              </h1>
            )}

            {/* Desktop Toggle */}
            <button
              type="button"
              onClick={() => dispatch(toggleSidebar())}
              className="hidden md:block p-2 rounded-lg text-muted-blue hover:bg-background hover:text-cream transition"
              title={
                isSidebarOpen
                  ? "Close Sidebar"
                  : "Open Sidebar"
              }
              aria-label={
                isSidebarOpen
                  ? "Collapse sidebar"
                  : "Expand sidebar"
              }
              aria-expanded={isSidebarOpen}
            >
              {isSidebarOpen ? (
                <PanelLeftClose size={20} />
              ) : (
                <PanelLeftOpen size={20} />
              )}
            </button>

            {/* Mobile Close */}
            {isSidebarOpen && (
              <button
                type="button"
                onClick={closeSidebar}
                className="md:hidden p-2 rounded-lg text-muted-blue hover:bg-background hover:text-cream transition"
                aria-label="Close menu"
              >
                <X size={22} />
              </button>
            )}
          </div>

          {isSidebarOpen && (
            <p className="text-xs text-muted-blue mt-2 px-3">
              Personal Finance Manager
            </p>
          )}
        </div>

        {/* Navigation */}
        <nav className="flex flex-col gap-2">
          {menuItems.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.name}
                to={item.path}
                end={item.path === "/"}
                onClick={handleNavigationClick}
                title={!isSidebarOpen ? item.name : ""}
                className={({ isActive }) =>
                  `flex items-center shrink-0 ${
                    isSidebarOpen
                      ? "gap-3 px-4"
                      : "justify-center px-2"
                  } py-3 rounded-lg transition ${
                    isActive
                      ? "bg-coral text-white"
                      : "text-muted-blue hover:bg-background hover:text-cream"
                  }`
                }
              >
                <Icon size={20} className="shrink-0" />

                {isSidebarOpen && (
                  <span className="text-sm font-medium whitespace-nowrap">
                    {item.name}
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="mt-auto pt-6 border-t border-muted-blue/20">
          {isSidebarOpen && (
            <p className="text-xs text-muted-blue text-center">
              ExpenseFlow © 2026
            </p>
          )}
        </div>
      </aside>
    </>
  );
}

export default Sidebar;

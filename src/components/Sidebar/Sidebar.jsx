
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
} from "lucide-react";

import { toggleSidebar } from "../../redux/slices/uiSlice";

function Sidebar() {
  const isSidebarOpen = useSelector(
    (state) => state.ui.isSidebarOpen
  );

  const dispatch = useDispatch();

  const menuItems = [
    {
      name: "Dashboard",
      path: "/",
      icon: LayoutDashboard,
    },
    {
      name: "Transactions",
      path: "/transactions",
      icon: ArrowLeftRight,
    },
    {
      name: "Wallets",
      path: "/wallets",
      icon: Wallet,
    },
    {
      name: "Reminders",
      path: "/reminders",
      icon: Bell,
    },
    {
      name: "Categories",
      path: "/categories",
      icon: Tags,
    },
    {
      name: "Reports",
      path: "/reports",
      icon: ChartNoAxesCombined,
    },
    {
      name: "Settings",
      path: "/settings",
      icon: Settings,
    },
  ];

  return (
    <aside
      className={`${
        isSidebarOpen ? "w-64 p-5" : "w-20 p-3"
      } min-h-screen bg-surface border-r border-muted-blue/20 flex flex-col transition-all duration-300`}
    >
      {/* Logo and Toggle */}
      <div className="mb-10">
        <div className="flex items-center justify-between px-2">
          {isSidebarOpen && (
            <h1 className="text-2xl font-bold text-coral">
              ExpenseFlow
            </h1>
          )}

          <button
            type="button"
            onClick={() => dispatch(toggleSidebar())}
            className="p-2 rounded-lg text-muted-blue hover:bg-background hover:text-cream"
            title={isSidebarOpen ? "Close Sidebar" : "Open Sidebar"}
          >
            {isSidebarOpen ? (
              <PanelLeftClose size={20} />
            ) : (
              <PanelLeftOpen size={20} />
            )}
          </button>
        </div>

        {isSidebarOpen && (
          <p className="text-xs text-muted-blue mt-1 px-3">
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
              title={!isSidebarOpen ? item.name : ""}
              className={({ isActive }) =>
                `flex items-center ${
                  isSidebarOpen ? "gap-3 px-4" : "justify-center px-2"
                } py-3 rounded-lg transition ${
                  isActive
                    ? "bg-coral text-white"
                    : "text-muted-blue hover:bg-background hover:text-cream"
                }`
              }
            >
              <Icon size={20} />

              {isSidebarOpen && (
                <span className="text-sm font-medium">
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
  );
}

export default Sidebar;

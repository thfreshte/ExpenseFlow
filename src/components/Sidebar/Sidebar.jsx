
import { NavLink } from "react-router-dom";

import {
  LayoutDashboard,
  ArrowLeftRight,
  Wallet,
  Tags,
  ChartNoAxesCombined,
  Settings,
  Bell,
} from "lucide-react";

function Sidebar() {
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
    <aside className="w-64 min-h-screen bg-surface border-r border-muted-blue/20 p-5 flex flex-col">
      {/* Logo */}
      <div className="mb-10 px-3">
        <h1 className="text-2xl font-bold text-coral">
          ExpenseFlow
        </h1>
        <p className="text-xs text-muted-blue mt-1">
          Personal Finance Manager
        </p>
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
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-lg transition ${
                  isActive
                    ? "bg-coral text-white"
                    : "text-muted-blue hover:bg-background hover:text-cream"
                }`
              }
            >
              <Icon size={20} />
              <span className="text-sm font-medium">
                {item.name}
              </span>
            </NavLink>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="mt-auto pt-6 border-t border-muted-blue/20">
        <p className="text-xs text-muted-blue text-center">
          ExpenseFlow © 2026
        </p>
      </div>
    </aside>
  );
}

export default Sidebar;

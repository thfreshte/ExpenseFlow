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

  const closeSidebar = () => {
    dispatch(setSidebarOpen(false));
  };

  const handleNavigationClick = () => {
    if (window.innerWidth < 768) {
      closeSidebar();
    }
  };

  return (
    <>
      {/* Reserve sidebar space on desktop */}
      <div
        aria-hidden="true"
        className={`
          hidden md:block shrink-0
          transition-[width] duration-300 ease-in-out
          ${isSidebarOpen ? "w-64" : "w-20"}
        `}
      />

      {/* Mobile Overlay */}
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
          fixed top-0 left-0 z-50
          h-screen h-dvh
          shrink-0
          overflow-y-auto overscroll-contain
          bg-surface
          border-r border-muted-blue/20
          flex flex-col
          transition-[width,padding,transform]
          duration-300 ease-in-out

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
            className={`
              flex items-center px-2
              ${
                isSidebarOpen
                  ? "justify-between"
                  : "justify-center"
              }
            `}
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
                  `flex items-center shrink-0
                   ${
                     isSidebarOpen
                       ? "gap-3 px-4"
                       : "justify-center px-2"
                   }
                   py-3 rounded-xl border border-transparent
                   sidebar-hover
                   ${
                     isActive
                       ? "sidebar-active"
                       : "text-muted-blue"
                   }`
                }
              >
                <Icon
                  size={20}
                  className="shrink-0 sidebar-icon"
                />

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
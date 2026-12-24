import {
  useContext,
  useState,
  useRef,
  useEffect,
} from "react";

import { Link } from "react-router-dom";

import {
  Bell,
  CalendarClock,
  AlertCircle,
  CheckCircle,
  X,
  ChevronRight,
} from "lucide-react";

import { ExpenseContext } from "../../context/ExpenseContext";
import { AuthContext } from "../../context/AuthContext";

const getDaysRemaining = (dueDate) => {
  const today = new Date();
  const due = new Date(`${dueDate}T00:00:00`);

  today.setHours(0, 0, 0, 0);

  return Math.round((due - today) / 86400000);
};

const loadReadNotifications = (storageKey) => {
  try {
    const saved = JSON.parse(
      localStorage.getItem(storageKey) || "[]"
    );

    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
};

function NotificationCenter() {
  const { reminders } = useContext(ExpenseContext);
  const { user } = useContext(AuthContext);

  const storageKey = `expenseflow_${user?.id ?? "guest"}_read_notifications`;

  const [isOpen, setIsOpen] = useState(false);

  const [readNotifications, setReadNotifications] =
    useState(() => loadReadNotifications(storageKey));

  const containerRef = useRef(null);

  // Load read notifications for the current account
  useEffect(() => {
    setReadNotifications(
      loadReadNotifications(storageKey)
    );

    setIsOpen(false);
  }, [storageKey]);

  const notifications = (reminders || [])
    .filter((reminder) => reminder.dueDate)
    .map((reminder) => ({
      ...reminder,
      days: getDaysRemaining(reminder.dueDate),

      // A new due date creates a new notification
      notificationKey: `${reminder.id}_${reminder.dueDate}`,
    }))
    .filter((reminder) => reminder.days <= 3)
    .sort((a, b) => a.days - b.days);

  const unreadCount = notifications.filter(
    (item) =>
      !readNotifications.includes(item.notificationKey)
  ).length;

  const overdue = notifications.filter(
    (item) => item.days < 0
  );

  const dueToday = notifications.filter(
    (item) => item.days === 0
  );

  const upcoming = notifications.filter(
    (item) => item.days > 0
  );

  // Mark current notifications as read
  const markAllAsRead = () => {
    const updatedNotifications = [
      ...new Set([
        ...readNotifications,
        ...notifications.map(
          (item) => item.notificationKey
        ),
      ]),
    ];

    setReadNotifications(updatedNotifications);

    try {
      localStorage.setItem(
        storageKey,
        JSON.stringify(updatedNotifications)
      );
    } catch {
      // The current session still keeps the read state
    }
  };

  const handleToggleNotifications = () => {
    if (!isOpen) {
      markAllAsRead();
    }

    setIsOpen(!isOpen);
  };

  // Close dropdown when clicking outside or pressing Escape
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target)
      ) {
        setIsOpen(false);
      }
    };

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    };

    document.addEventListener(
      "mousedown",
      handleClickOutside
    );

    document.addEventListener(
      "keydown",
      handleEscape
    );

    return () => {
      document.removeEventListener(
        "mousedown",
        handleClickOutside
      );

      document.removeEventListener(
        "keydown",
        handleEscape
      );
    };
  }, []);

  const getNotificationStyle = (days) => {
    if (days < 0) {
      return {
        icon: AlertCircle,
        color: "text-red-400",
        background: "bg-red-400/10",
        message: `${Math.abs(days)} ${
          Math.abs(days) === 1 ? "day" : "days"
        } overdue`,
      };
    }

    if (days === 0) {
      return {
        icon: AlertCircle,
        color: "text-coral",
        background: "bg-coral/10",
        message: "Due today",
      };
    }

    return {
      icon: CalendarClock,
      color: "text-amber-400",
      background: "bg-amber-400/10",
      message: `Due in ${days} ${
        days === 1 ? "day" : "days"
      }`,
    };
  };

  const renderNotification = (item) => {
    const style = getNotificationStyle(item.days);
    const Icon = style.icon;

    return (
      <Link
        key={item.notificationKey}
        to="/reminders"
        onClick={() => setIsOpen(false)}
        className="flex items-center gap-3 p-3 rounded-xl hover:bg-muted-blue/10 transition"
      >
        <div
          className={`p-2 rounded-lg shrink-0 ${style.background}`}
        >
          <Icon
            size={18}
            className={style.color}
          />
        </div>

        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-cream truncate">
            {item.title}
          </p>

          <p className={`text-xs mt-1 ${style.color}`}>
            {style.message}
          </p>
        </div>

        <ChevronRight
          size={16}
          className="text-muted-blue shrink-0"
        />
      </Link>
    );
  };

  const renderSection = (title, items) => {
    if (items.length === 0) {
      return null;
    }

    return (
      <div>
        <p className="text-xs font-semibold text-muted-blue px-3 py-2 uppercase tracking-wider">
          {title}
        </p>

        {items.map(renderNotification)}
      </div>
    );
  };

  return (
    <div
      ref={containerRef}
      className="relative shrink-0"
    >
      {/* Notification Button */}
      <button
        type="button"
        onClick={handleToggleNotifications}
        className="relative p-2 rounded-full bg-surface text-cream hover:text-coral transition"
        aria-label={
          unreadCount > 0
            ? `Notifications, ${unreadCount} unread`
            : "Notifications"
        }
        aria-expanded={isOpen}
        title="Notifications"
      >
        <Bell size={20} />

        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 min-w-4 h-4 px-1 flex items-center justify-center bg-coral text-white text-[10px] font-bold rounded-full">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </button>

      {/* Notification Dropdown */}
      {isOpen && (
        <div className="fixed top-20 left-3 right-3 sm:absolute sm:top-12 sm:left-auto sm:right-0 sm:w-96 z-50 bg-surface border border-muted-blue/20 rounded-2xl shadow-2xl overflow-hidden">

          {/* Dropdown Header */}
          <div className="flex items-center justify-between p-4 border-b border-muted-blue/20">

            <div>
              <h3 className="text-base font-bold text-cream">
                Notifications
              </h3>

              <p className="text-xs text-muted-blue mt-1">
                {notifications.length} active{" "}
                {notifications.length === 1
                  ? "notification"
                  : "notifications"}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="p-1.5 rounded-lg text-muted-blue hover:text-cream hover:bg-muted-blue/10 transition"
              aria-label="Close notifications"
            >
              <X size={20} />
            </button>
          </div>

          {/* Notification List */}
          <div className="max-h-80 overflow-y-auto p-2">

            {notifications.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-10 px-4 text-center">

                <div className="p-4 rounded-full bg-sage/10 mb-3">
                  <CheckCircle
                    size={30}
                    className="text-sage"
                  />
                </div>

                <p className="text-sm font-semibold text-cream">
                  You're all caught up!
                </p>

                <p className="text-xs text-muted-blue mt-2">
                  No upcoming payments in the next 3 days.
                </p>

              </div>
            ) : (
              <>
                {renderSection("Overdue", overdue)}

                {renderSection("Due Today", dueToday)}

                {renderSection("Upcoming", upcoming)}
              </>
            )}

          </div>

          {/* Dropdown Footer */}
          <div className="border-t border-muted-blue/20 p-2">

            <Link
              to="/reminders"
              onClick={() => setIsOpen(false)}
              className="flex items-center justify-center gap-2 p-2 text-sm font-medium text-coral hover:bg-coral/10 rounded-lg transition"
            >
              View all reminders

              <ChevronRight size={16} />
            </Link>

          </div>

        </div>
      )}
    </div>
  );
}

export default NotificationCenter;
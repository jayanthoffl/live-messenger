import React, { useEffect, useState } from 'react';
import { Bell, CheckCircle, AlertCircle, Info, X } from 'lucide-react';

export function useNotification() {
  const [notifications, setNotifications] = useState([]);

  const addNotification = (message, type = 'info', duration = 3000) => {
    const id = Date.now();
    const notification = { id, message, type };

    setNotifications((prev) => [...prev, notification]);

    if (duration > 0) {
      setTimeout(() => {
        removeNotification(id);
      }, duration);
    }

    return id;
  };

  const removeNotification = (id) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  return { notifications, addNotification, removeNotification };
}

export function NotificationContainer({ notifications = [], onRemove }) {
  return (
    <div className="fixed top-4 right-4 z-50 space-y-2 max-w-md">
      {notifications.map((notification) => (
        <Notification
          key={notification.id}
          notification={notification}
          onRemove={() => onRemove(notification.id)}
        />
      ))}
    </div>
  );
}

function Notification({ notification, onRemove }) {
  const { message, type } = notification;

  const typeConfig = {
    success: {
      bg: 'bg-emerald-50',
      border: 'border-emerald-200',
      text: 'text-emerald-800',
      icon: 'text-emerald-500',
      Icon: CheckCircle,
    },
    error: {
      bg: 'bg-red-50',
      border: 'border-red-200',
      text: 'text-red-800',
      icon: 'text-red-500',
      Icon: AlertCircle,
    },
    info: {
      bg: 'bg-blue-50',
      border: 'border-blue-200',
      text: 'text-blue-800',
      icon: 'text-blue-500',
      Icon: Info,
    },
  };

  const config = typeConfig[type] || typeConfig.info;
  const Icon = config.Icon;

  return (
    <div
      className={`${config.bg} border ${config.border} ${config.text} px-4 py-3 rounded-lg shadow-lg flex items-start gap-3 animate-slideIn`}
      role="alert"
    >
      <Icon className={`${config.icon} flex-shrink-0 mt-0.5`} size={20} />
      <span className="flex-1 text-sm font-medium">{message}</span>
      <button
        onClick={onRemove}
        className={`${config.icon} hover:opacity-70 transition flex-shrink-0`}
      >
        <X size={16} />
      </button>
    </div>
  );
}

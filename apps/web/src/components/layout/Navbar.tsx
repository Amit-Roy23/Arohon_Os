'use client';

import React, { useState, useEffect, useRef } from 'react';
import {
  Bell,
  Search,
  LogOut,
  ShieldCheck,
  Zap,
  Sun,
  Moon,
  CheckCheck,
  ExternalLink,
  ClipboardList,
  Info,
  AlertCircle,
  Volume2,
  Menu,
} from 'lucide-react';
import { useAuth } from '../../providers/AuthProvider';
import { useTheme } from '../../providers/ThemeProvider';
import { useSidebar } from '../../providers/SidebarProvider';
import { Button } from '../ui/Button';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '../../lib/api-client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

interface INotification {
  id: string;
  title: string;
  message: string;
  type: string;
  isRead: boolean;
  link?: string;
  createdAt: string;
}

export function Navbar() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { toggleMobile } = useSidebar();
  const router = useRouter();
  const queryClient = useQueryClient();

  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);
  const [pushPermission, setPushPermission] = useState<NotificationPermission>('default');

  useEffect(() => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      setPushPermission(Notification.permission);
    }
  }, []);

  // Close notifications dropdown on click outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
        setIsNotifOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Fetch notifications
  const { data: notifications = [] } = useQuery<INotification[]>({
    queryKey: ['notifications'],
    queryFn: () => apiClient<INotification[]>('/notifications'),
    refetchInterval: 10000, // Poll every 10s for live notifications
    enabled: !!user,
  });

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  // Trigger push notification for new unread items if enabled
  const previousNotifsRef = useRef<string[]>([]);
  useEffect(() => {
    if (pushPermission === 'granted' && notifications.length > 0) {
      const newItems = notifications.filter(
        (n) => !n.isRead && !previousNotifsRef.current.includes(n.id)
      );
      if (newItems.length > 0 && previousNotifsRef.current.length > 0) {
        newItems.forEach((item) => {
          try {
            new Notification(item.title, {
              body: item.message,
              icon: '/favicon.ico',
            });
          } catch (e) {
            console.error('Desktop notification error:', e);
          }
        });
      }
      previousNotifsRef.current = notifications.map((n) => n.id);
    }
  }, [notifications, pushPermission]);

  const requestPushPermission = async () => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      const result = await Notification.requestPermission();
      setPushPermission(result);
      if (result === 'granted') {
        new Notification('ArohonOS Notifications Enabled', {
          body: 'You will receive instant desktop alerts for assigned tasks and updates.',
        });
      }
    }
  };

  const markReadMutation = useMutation({
    mutationFn: (id: string) =>
      apiClient(`/notifications/${id}/read`, { method: 'PATCH' }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    },
  });

  const markAllReadMutation = useMutation({
    mutationFn: () => apiClient('/notifications/read-all', { method: 'PATCH' }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    },
  });

  const handleNotificationClick = (item: INotification) => {
    if (!item.isRead) {
      markReadMutation.mutate(item.id);
    }
    setIsNotifOpen(false);
    if (item.link) {
      router.push(item.link);
    }
  };

  const getWorkspaceTitle = () => {
    if (user?.role === 'SUPER_ADMIN') return 'Super Admin Command';
    if (user?.role === 'MANAGER') return 'Operations Manager Hub';
    return 'Employee Workspace';
  };

  const formatTimeAgo = (dateStr: string) => {
    const diff = Math.floor((new Date().getTime() - new Date(dateStr).getTime()) / 1000);
    if (diff < 60) return 'Just now';
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    return `${Math.floor(diff / 86400)}d ago`;
  };

  return (
    <header className="h-16 border-b border-gray-800/80 bg-gray-950/70 backdrop-blur-xl px-4 sm:px-6 flex items-center justify-between sticky top-0 z-30 transition-colors">
      {/* Left Area: Mobile Hamburger + Workspace Indicator */}
      <div className="flex items-center gap-3">
        <button
          onClick={toggleMobile}
          className="lg:hidden p-2 rounded-xl bg-gray-900 border border-gray-800 text-gray-300 hover:text-white hover:bg-gray-800 transition-colors"
          aria-label="Open Mobile Menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2">
          <div className="hidden sm:flex w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span className="text-sm font-bold text-gray-100 tracking-tight">
            {getWorkspaceTitle()}
          </span>
        </div>
      </div>

      {/* Right Area: Actions, Theme, Notifications & User */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* Light / Dark Mode Toggle */}
        <button
          onClick={toggleTheme}
          className="p-2 rounded-xl bg-gray-900/90 hover:bg-gray-800 border border-gray-800 text-gray-300 hover:text-amber-400 transition-all shadow-sm active:scale-95"
          title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Mode`}
        >
          {theme === 'dark' ? (
            <Sun className="w-4 h-4 text-amber-400 hover:rotate-45 transition-transform" />
          ) : (
            <Moon className="w-4 h-4 text-blue-500 hover:-rotate-12 transition-transform" />
          )}
        </button>

        {/* Notifications Popover */}
        <div className="relative" ref={notifRef}>
          <button
            onClick={() => setIsNotifOpen(!isNotifOpen)}
            className="relative p-2 rounded-xl bg-gray-900/90 hover:bg-gray-800 border border-gray-800 text-gray-300 hover:text-blue-400 transition-all shadow-sm active:scale-95"
            title="Notifications"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-blue-600 text-white text-[10px] font-extrabold flex items-center justify-center border-2 border-gray-950 animate-pulse">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </button>

          {/* Notifications Dropdown */}
          {isNotifOpen && (
            <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl bg-gray-900 border border-gray-800 shadow-2xl z-50 overflow-hidden animate-fade-in">
              <div className="p-3.5 border-b border-gray-800 flex items-center justify-between bg-gray-950/80">
                <div className="flex items-center gap-2">
                  <Bell className="w-4 h-4 text-blue-400" />
                  <span className="text-xs font-bold text-gray-200">Live Notifications</span>
                  {unreadCount > 0 && (
                    <span className="px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-500/20 text-blue-400 border border-blue-500/30">
                      {unreadCount} new
                    </span>
                  )}
                </div>
                {unreadCount > 0 && (
                  <button
                    onClick={() => markAllReadMutation.mutate()}
                    className="text-[11px] text-blue-400 hover:text-blue-300 flex items-center gap-1 font-semibold transition-colors"
                  >
                    <CheckCheck className="w-3.5 h-3.5" />
                    <span>Mark all read</span>
                  </button>
                )}
              </div>

              {/* Push Permission Prompt */}
              {pushPermission !== 'granted' && (
                <div className="p-2.5 bg-blue-500/10 border-b border-blue-500/20 flex items-center justify-between gap-2">
                  <div className="text-[11px] text-blue-300 flex items-center gap-1.5 font-medium">
                    <Volume2 className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                    <span>Enable push alerts</span>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={requestPushPermission}
                    className="text-[10px] py-1 px-2 h-auto border-blue-500/30 text-blue-300 hover:bg-blue-600 hover:text-white rounded-lg"
                  >
                    Enable
                  </Button>
                </div>
              )}

              {/* Notifications List */}
              <div className="max-h-80 overflow-y-auto divide-y divide-gray-800/50">
                {notifications.length === 0 ? (
                  <div className="p-8 text-center text-xs text-gray-400">
                    <Bell className="w-7 h-7 text-gray-600 mx-auto mb-2 opacity-50" />
                    <p className="font-medium">No notifications yet</p>
                  </div>
                ) : (
                  notifications.map((item) => (
                    <div
                      key={item.id}
                      onClick={() => handleNotificationClick(item)}
                      className={`p-3.5 flex items-start gap-3 hover:bg-gray-800/60 cursor-pointer transition-colors ${
                        !item.isRead ? 'bg-blue-600/5' : ''
                      }`}
                    >
                      <div className="mt-0.5 shrink-0">
                        {item.type === 'TASK_ASSIGNED' ? (
                          <div className="w-7 h-7 rounded-xl bg-blue-500/20 text-blue-400 flex items-center justify-center border border-blue-500/30">
                            <ClipboardList className="w-3.5 h-3.5" />
                          </div>
                        ) : item.type === 'ALERT' ? (
                          <div className="w-7 h-7 rounded-xl bg-rose-500/20 text-rose-400 flex items-center justify-center border border-rose-500/30">
                            <AlertCircle className="w-3.5 h-3.5" />
                          </div>
                        ) : (
                          <div className="w-7 h-7 rounded-xl bg-purple-500/20 text-purple-400 flex items-center justify-center border border-purple-500/30">
                            <Info className="w-3.5 h-3.5" />
                          </div>
                        )}
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-1">
                          <p
                            className={`text-xs truncate ${
                              !item.isRead ? 'font-bold text-gray-100' : 'font-medium text-gray-300'
                            }`}
                          >
                            {item.title}
                          </p>
                          <span className="text-[10px] text-gray-500 shrink-0 font-mono">
                            {formatTimeAgo(item.createdAt)}
                          </span>
                        </div>
                        <p className="text-[11px] text-gray-400 mt-0.5 line-clamp-2 leading-relaxed">
                          {item.message}
                        </p>
                      </div>

                      {!item.isRead && (
                        <div className="w-2 h-2 rounded-full bg-blue-500 shrink-0 mt-1.5 shadow-sm shadow-blue-500" />
                      )}
                    </div>
                  ))
                )}
              </div>

              {notifications.length > 0 && (
                <div className="p-2.5 border-t border-gray-800 bg-gray-950/60 text-center">
                  <Link
                    href="/my-tasks"
                    onClick={() => setIsNotifOpen(false)}
                    className="text-[11px] text-gray-400 hover:text-blue-400 font-semibold transition-colors"
                  >
                    View All Assigned Tasks &rarr;
                  </Link>
                </div>
              )}
            </div>
          )}
        </div>

        {/* User Info */}
        <div className="text-right hidden md:block">
          <p className="text-xs font-bold text-gray-200 truncate">
            {user?.firstName} {user?.lastName}
          </p>
          <p className="text-[10px] text-gray-400 font-mono truncate">{user?.email}</p>
        </div>

        {/* Sign Out Button */}
        <Button
          variant="ghost"
          size="sm"
          onClick={logout}
          className="text-gray-400 hover:text-rose-400 text-xs rounded-xl"
        >
          <LogOut className="w-3.5 h-3.5 sm:mr-1.5" />
          <span className="hidden sm:inline">Sign Out</span>
        </Button>
      </div>
    </header>
  );
}

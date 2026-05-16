import React, { createContext, useContext, useState, useCallback, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, AlertCircle, Info, X, Bell } from 'lucide-react';
import { useSocket } from './SocketContext';
import api from '../api/axios';

const NotificationContext = createContext();

export function NotificationProvider({ children }) {
    const [notifications, setNotifications] = useState([]);
    const [notificationsList, setNotificationsList] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const socket = useSocket();
    const showNotificationRef = useRef(null);

    function showNotification(message, type = 'info') {
        const localId = Date.now();
        setNotifications(prev => [...prev, { localId, message, type }]);
        setTimeout(() => {
            setNotifications(prev => prev.filter(n => n.localId !== localId));
        }, 5000);
    }

    useEffect(() => {
        showNotificationRef.current = showNotification;
    });

    const fetchNotifications = useCallback(async () => {
        try {
            const res = await api.get('/notifications');
            if (res.data?.data) {
                setNotificationsList(res.data.data);
                setUnreadCount(res.data.data.filter(n => !n.isRead).length);
            }
        } catch (error) {
            console.error('Failed to fetch notifications', error);
        }
    }, []);

    useEffect(() => {
        fetchNotifications();
        if ("Notification" in window && Notification.permission === "default") {
            Notification.requestPermission();
        }
    }, [fetchNotifications]);

    useEffect(() => {
        if (!socket) return;

        const handleNewNotification = (notification) => {
            setNotificationsList(prev => [notification, ...prev]);
            setUnreadCount(prev => prev + 1);
            showNotification(notification.message, 'info');

            if ("Notification" in window && Notification.permission === "granted") {
                new Notification("Shnoor Cloud", {
                    body: notification.message,
                    icon: notification.sender?.avatar || '/favicon.svg',
                    tag: notification._id
                });
            }
        };

        socket.on('new_notification', handleNewNotification);
        return () => socket.off('new_notification', handleNewNotification);
    }, [socket]);

    const markAsRead = async (id) => {
        try {
            await api.patch(`/notifications/${id}/read`);
            setNotificationsList(prev => prev.map(n => n._id === id ? { ...n, isRead: true } : n));
            setUnreadCount(prev => Math.max(0, prev - 1));
        } catch (error) {
            console.error('Failed to mark notification as read', error);
        }
    };

    const markAllAsRead = async () => {
        try {
            await api.patch('/notifications/read-all');
            setNotificationsList(prev => prev.map(n => ({ ...n, isRead: true })));
            setUnreadCount(0);
        } catch (error) {
            console.error('Failed to mark all notifications as read', error);
        }
    };

    const deleteNotificationItem = async (id) => {
        try {
            await api.delete(`/notifications/${id}`);
            const wasUnread = notificationsList.find(n => n._id === id && !n.isRead);
            setNotificationsList(prev => prev.filter(n => n._id !== id));
            if (wasUnread) setUnreadCount(prev => Math.max(0, prev - 1));
        } catch (error) {
            console.error('Failed to delete notification', error);
        }
    };

    return (
        <NotificationContext.Provider value={{
            showNotification,
            notificationsList,
            unreadCount,
            markAsRead,
            markAllAsRead,
            deleteNotification: deleteNotificationItem
        }}>
            {children}
            <div className="fixed bottom-8 right-8 z-[100] flex flex-col gap-3 pointer-events-none">
                <AnimatePresence>
                    {notifications.map((n) => (
                        <motion.div
                            key={n.localId}
                            initial={{ opacity: 0, x: 20, scale: 0.9 }}
                            animate={{ opacity: 1, x: 0, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.2 } }}
                            className="pointer-events-auto"
                        >
                            <div className={`flex items-center gap-4 px-6 py-4 rounded-2xl shadow-2xl backdrop-blur-xl border ${
                                n.type === 'success' ? 'bg-green-500/10 border-green-500/20 text-green-400' :
                                n.type === 'error' ? 'bg-red-500/10 border-red-500/20 text-red-400' :
                                'bg-slate-900/90 border-white/10 text-slate-100'
                            } min-w-[320px]`}>
                                <div className="shrink-0">
                                    {n.type === 'success' && <CheckCircle2 size={20} />}
                                    {n.type === 'error' && <AlertCircle size={20} />}
                                    {n.type === 'info' && <Info size={20} />}
                                </div>
                                <p className="text-[13px] font-bold tracking-tight flex-1">{n.message}</p>
                                <button
                                    onClick={() => setNotifications(prev => prev.filter(item => item.localId !== n.localId))}
                                    className="p-1 hover:bg-white/10 rounded-lg transition-colors"
                                >
                                    <X size={16} />
                                </button>
                            </div>
                        </motion.div>
                    ))}
                </AnimatePresence>
            </div>
        </NotificationContext.Provider>
    );
}

export const useNotification = () => useContext(NotificationContext);
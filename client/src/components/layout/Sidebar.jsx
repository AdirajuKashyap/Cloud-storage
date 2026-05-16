import React, { useState, useEffect } from 'react';
import {
    Cloud, HardDrive, Clock, Trash2, Settings,
    LogOut, Star, Users, PieChart, CreditCard,
    Plus
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../../api/axios';

const SidebarItem = ({ icon: Icon, label, active, onClick }) => (
    <button
        onClick={onClick}
        className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-r-full transition-all duration-200 group ${
            active
            ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400 font-bold'
            : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/40'
        }`}
    >
        <Icon className={`w-5 h-5 ${active ? 'text-blue-600' : 'text-slate-500 group-hover:text-slate-900 dark:group-hover:text-slate-200'}`} />
        <span className="text-[14px] tracking-tight">{label}</span>
    </button>
);

const Sidebar = ({ view, onViewChange, onNewFile, onNewFolder }) => {
    const { logout } = useAuth();
    const [isNewMenuOpen, setIsNewMenuOpen] = useState(false);
    const [stats, setStats] = useState({ totalSize: 0, count: 0 });

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const res = await api.get('/files/stats');
                setStats(res.data.data);
            } catch (error) {
                console.error('Failed to fetch storage stats');
            }
        };
        fetchStats();
        const interval = setInterval(fetchStats, 30000);
        return () => clearInterval(interval);
    }, []);

    const formatSize = (bytes) => {
        if (bytes === 0) return '0 B';
        const k = 1024;
        const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    };

    const limit = 10 * 1024 * 1024 * 1024;
    const percentage = Math.min((stats.totalSize / limit) * 100, 100).toFixed(1);

    return (
        <aside className="w-64 bg-[#f8f9fa] dark:bg-slate-950 flex flex-col h-full font-sans transition-all">
            <div className="p-4 pt-6 flex items-center gap-2 mb-4">
                <div className="flex items-center gap-2 px-2">
                    <Cloud className="w-8 h-8 text-blue-600" />
                    <span className="text-xl font-medium text-slate-700 dark:text-slate-200">Shnoor</span>
                </div>
            </div>

            <div className="px-4 mb-6 relative">
                <button
                    onClick={() => setIsNewMenuOpen(!isNewMenuOpen)}
                    className="flex items-center gap-3 px-5 py-3.5 bg-white dark:bg-slate-900 rounded-2xl shadow-[0_1px_3px_0_rgba(60,64,67,0.3),0_4px_8px_3px_rgba(60,64,67,0.15)] hover:shadow-[0_1px_3px_0_rgba(60,64,67,0.3),0_4px_8px_3px_rgba(60,64,67,0.2)] transition-all group"
                >
                    <Plus className="w-6 h-6 text-blue-600" />
                    <span className="text-sm font-medium text-slate-700 dark:text-slate-200">New</span>
                </button>

                <AnimatePresence>
                    {isNewMenuOpen && (
                        <>
                            <div className="fixed inset-0 z-10" onClick={() => setIsNewMenuOpen(false)} />
                            <motion.div
                                initial={{ opacity: 0, y: -10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -10 }}
                                className="absolute left-4 top-16 w-56 bg-white dark:bg-slate-900 rounded-xl shadow-2xl border border-slate-100 dark:border-slate-800 py-2 z-20"
                            >
                                <button
                                    onClick={() => { onNewFolder(); setIsNewMenuOpen(false); }}
                                    className="w-full flex items-center gap-3 px-4 py-2 hover:bg-slate-50 dark:hover:bg-slate-800 text-sm text-slate-700 dark:text-slate-200 transition-colors"
                                >
                                    <Plus className="w-4 h-4" /> New folder
                                </button>
                                <div className="h-px bg-slate-100 dark:bg-slate-800 my-1" />
                                <button
                                    onClick={() => { onNewFile(); setIsNewMenuOpen(false); }}
                                    className="w-full flex items-center gap-3 px-4 py-2 hover:bg-slate-50 dark:hover:bg-slate-800 text-sm text-slate-700 dark:text-slate-200 transition-colors"
                                >
                                    <Cloud className="w-4 h-4" /> File upload
                                </button>
                            </motion.div>
                        </>
                    )}
                </AnimatePresence>
            </div>

            <nav className="flex-1 pr-4 overflow-y-auto no-scrollbar">
                <div className="space-y-0.5">
                    <SidebarItem icon={HardDrive} label="My Drive" active={view === 'all'} onClick={() => onViewChange('all')} />
                    <SidebarItem icon={Users} label="Shared with me" active={view === 'shared'} onClick={() => onViewChange('shared')} />
                    <SidebarItem icon={Clock} label="Recent" active={view === 'recent'} onClick={() => onViewChange('recent')} />
                    <SidebarItem icon={Star} label="Starred" active={view === 'starred'} onClick={() => onViewChange('starred')} />
                    <SidebarItem icon={Trash2} label="Trash" active={view === 'trash'} onClick={() => onViewChange('trash')} />
                </div>

                <div className="mt-8">
                    <div className="h-px bg-slate-200 dark:bg-slate-800 mb-4" />
                    <div className="space-y-0.5">
                        <SidebarItem icon={PieChart} label="Storage" active={view === 'storage'} onClick={() => onViewChange('storage')} />
                        <SidebarItem icon={CreditCard} label="Subscription" active={view === 'plans'} onClick={() => onViewChange('plans')} />
                        <SidebarItem icon={Settings} label="Settings" active={view === 'settings'} onClick={() => onViewChange('settings')} />
                    </div>
                </div>

                <div className="mt-10 px-4 mb-6">
                    <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-100 dark:border-slate-800 shadow-sm">
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-[11px] font-black uppercase tracking-widest text-slate-400">Storage</span>
                            <span className="text-[11px] font-black text-blue-600">{percentage}%</span>
                        </div>
                        <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                            <motion.div
                                initial={{ width: 0 }}
                                animate={{ width: `${percentage}%` }}
                                className="h-full bg-blue-600 rounded-full shadow-[0_0_8px_rgba(37,99,235,0.4)]"
                            />
                        </div>
                        <p className="mt-3 text-[10px] text-slate-500 font-bold uppercase tracking-tight">
                            {formatSize(stats.totalSize)} <span className="text-slate-300 mx-1">/</span> 10 GB USED
                        </p>
                        <button
                            onClick={() => onViewChange('plans')}
                            className="mt-4 w-full py-2.5 bg-blue-50 dark:bg-blue-900/20 text-blue-600 text-[10px] font-black uppercase tracking-widest rounded-xl hover:bg-blue-100 transition-all active:scale-[0.98]"
                        >
                            Get More Space
                        </button>
                    </div>
                </div>
            </nav>

            <div className="p-4 mt-auto border-t border-slate-200 dark:border-slate-800">
                <button
                    onClick={logout}
                    className="w-full flex items-center gap-3 px-4 py-2.5 text-slate-500 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-xl transition-all duration-300 group"
                >
                    <LogOut className="w-[18px] h-[18px]" />
                    <span className="text-[13px] font-medium">Sign out</span>
                </button>
            </div>
        </aside>
    );
};

export default Sidebar;
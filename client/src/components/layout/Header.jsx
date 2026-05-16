import React from 'react';
import { Search, User, Sun, Moon, HelpCircle, Settings, Grid } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import NotificationCenter from './NotificationCenter';

const Header = ({ user, onSearch }) => {
    const { darkMode, toggleTheme } = useTheme();

    return (
        <header className="h-16 bg-[#f8f9fa] dark:bg-slate-950 border-b border-transparent px-6 flex items-center justify-between sticky top-0 z-40 transition-all">
            <div className="flex-1 max-w-3xl relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <Search className="w-5 h-5 text-slate-500 group-focus-within:text-slate-700 transition-colors" />
                </div>
                <input
                    type="text"
                    placeholder="Search in Drive"
                    onChange={(e) => onSearch(e.target.value)}
                    className="w-full bg-slate-100 dark:bg-slate-900 border-none focus:bg-white dark:focus:bg-slate-800 py-3 pl-12 pr-4 rounded-xl text-[15px] text-slate-700 dark:text-slate-200 placeholder:text-slate-500 focus:outline-none transition-all shadow-none focus:shadow-[0_1px_1px_0_rgba(65,69,73,0.3),0_1px_3px_1px_rgba(65,69,73,0.15)]"
                />
            </div>

            <div className="flex items-center gap-2 ml-4">
                <button
                    onClick={toggleTheme}
                    className="p-2 text-slate-600 dark:text-slate-400 hover:bg-slate-200/50 dark:hover:bg-slate-900 rounded-full transition-all"
                >
                    {darkMode ? <Sun size={20} /> : <Moon size={20} />}
                </button>
                <NotificationCenter />
                <button className="p-2 text-slate-600 dark:text-slate-400 hover:bg-slate-200/50 dark:hover:bg-slate-900 rounded-full transition-all">
                    <HelpCircle size={20} />
                </button>
                <button className="p-2 text-slate-600 dark:text-slate-400 hover:bg-slate-200/50 dark:hover:bg-slate-900 rounded-full transition-all">
                    <Settings size={20} />
                </button>
                <div className="flex items-center gap-2 ml-2 pl-4 border-l border-slate-200 dark:border-slate-800">
                    <button className="p-2 text-slate-600 dark:text-slate-400 hover:bg-slate-200/50 dark:hover:bg-slate-900 rounded-full transition-all">
                        <Grid size={20} />
                    </button>
                    <div className="w-9 h-9 rounded-full bg-blue-600 flex items-center justify-center text-white font-bold text-sm overflow-hidden">
                        {user?.avatar ? (
                            <img src={user.avatar} alt="Avatar" className="w-full h-full object-cover" />
                        ) : (
                            <span>{user?.name?.charAt(0).toUpperCase() || 'U'}</span>
                        )}
                    </div>
                </div>
            </div>
        </header>
    );
};

export default Header;
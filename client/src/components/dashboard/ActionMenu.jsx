import React, { useState, useEffect, useRef } from 'react';
import { MoreVertical, Download, Trash2, Edit, Share2, FolderOpen, Star, MoreHorizontal } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const ActionMenu = ({ onRename, onDelete, onShare, onDownload, onMove, onStar, isStarred, isFolder }) => {
    const [isOpen, setIsOpen] = useState(false);
    const menuRef = useRef(null);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (menuRef.current && !menuRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleAction = (action) => {
        setIsOpen(false);
        action();
    };

    return (
        <div className="relative" ref={menuRef}>
            <button
                onClick={(e) => { e.stopPropagation(); setIsOpen(!isOpen); }}
                className={`p-2.5 rounded-xl transition-all ${isOpen ? 'bg-slate-100 dark:bg-slate-800 text-slate-900' : 'text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800'}`}
            >
                <MoreVertical size={20} />
            </button>

            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95, y: -10 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: -10 }}
                        transition={{ duration: 0.15 }}
                        className="absolute right-0 mt-1 w-56 bg-white dark:bg-slate-900 rounded-lg py-2 z-[60] shadow-[0_2px_10px_rgba(0,0,0,0.2)] border border-slate-200 dark:border-slate-800 overflow-hidden"
                    >
                        <button
                            onClick={(e) => { e.stopPropagation(); handleAction(onStar); }}
                            className={`w-full flex items-center gap-3 px-4 py-2 text-[14px] transition-colors ${isStarred ? 'text-amber-600 bg-amber-50 dark:bg-amber-900/20' : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'}`}
                        >
                            <Star className={`w-4 h-4 ${isStarred ? 'fill-current' : ''}`} /> {isStarred ? 'Remove from starred' : 'Add to starred'}
                        </button>
                        {!isFolder && (
                            <button
                                onClick={(e) => { e.stopPropagation(); handleAction(onDownload); }}
                                className="w-full flex items-center gap-3 px-4 py-2 text-[14px] text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                            >
                                <Download size={16} /> Download
                            </button>
                        )}
                        <button
                            onClick={(e) => { e.stopPropagation(); handleAction(onRename); }}
                            className="w-full flex items-center gap-3 px-4 py-2 text-[14px] text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                        >
                            <Edit size={16} /> Rename
                        </button>
                        <button
                            onClick={(e) => { e.stopPropagation(); handleAction(onMove); }}
                            className="w-full flex items-center gap-3 px-4 py-2 text-[14px] text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                        >
                            <FolderOpen size={16} /> Move
                        </button>
                        {!isFolder && (
                            <button
                                onClick={(e) => { e.stopPropagation(); handleAction(onShare); }}
                                className="w-full flex items-center gap-3 px-4 py-2 text-[14px] text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                            >
                                <Share2 size={16} /> Share
                            </button>
                        )}
                        <div className="h-px bg-slate-200 dark:bg-slate-800 my-1" />
                        <button
                            onClick={(e) => { e.stopPropagation(); handleAction(onDelete); }}
                            className="w-full flex items-center gap-3 px-4 py-2 text-[14px] text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                        >
                            <Trash2 size={16} /> Remove
                        </button>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default ActionMenu;
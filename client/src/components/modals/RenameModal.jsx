import React, { useState } from 'react';
import { X, Edit, AlertCircle } from 'lucide-react';
import api from '../../api/axios';
import { motion, AnimatePresence } from 'framer-motion';

const RenameModal = ({ isOpen, onClose, item, isFolder }) => {
    const [name, setName] = useState(isFolder ? item?.name : item?.fileName);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const handleRename = async (e) => {
        e.preventDefault();
        if (!name.trim()) return;
        setLoading(true);
        setError(null);
        try {
            const endpoint = isFolder ? `/folders/${item._id}` : `/files/${item._id}`;
            const body = isFolder ? { name } : { fileName: name };
            await api.patch(endpoint, body);
            onClose();
            window.location.reload();
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to rename item');
        } finally {
            setLoading(false);
        }
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        className="bg-white dark:bg-slate-900 w-full max-w-md rounded-3xl overflow-hidden shadow-2xl border border-slate-100 dark:border-slate-800"
                    >
                        <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
                            <h2 className="text-xl font-black text-slate-900 dark:text-slate-100 tracking-tight">Rename {isFolder ? 'Folder' : 'File'}</h2>
                            <button onClick={onClose} className="text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 transition-colors">
                                <X className="w-6 h-6" />
                            </button>
                        </div>

                        <form onSubmit={handleRename} className="p-8">
                            <div className="mb-6">
                                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 ml-1">New Identity</label>
                                <div className="relative">
                                    <Edit className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-300" />
                                    <input
                                        autoFocus
                                        type="text"
                                        value={name}
                                        onChange={(e) => setName(e.target.value)}
                                        className="w-full bg-slate-50 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800 rounded-xl py-3.5 pl-12 pr-4 text-slate-900 dark:text-slate-100 font-bold focus:outline-none focus:ring-2 focus:ring-blue-600/10 focus:border-blue-600/30 transition-all"
                                    />
                                </div>
                            </div>

                            {error && (
                                <div className="mb-6 flex items-center gap-2 text-red-600 text-xs bg-red-50 dark:bg-red-950/20 p-4 rounded-xl font-bold border border-red-100 dark:border-red-900/30">
                                    <AlertCircle className="w-4 h-4" />
                                    <span>{error}</span>
                                </div>
                            )}

                            <div className="flex gap-3">
                                <button
                                    type="button"
                                    onClick={onClose}
                                    className="flex-1 py-4 px-6 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 font-bold hover:bg-slate-50 dark:hover:bg-slate-800 transition-all text-sm"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={!name.trim() || loading}
                                    className="flex-1 py-4 px-6 rounded-xl bg-blue-600 text-white font-bold hover:bg-blue-700 transition-all disabled:opacity-50 shadow-lg shadow-blue-600/20 text-sm"
                                >
                                    {loading ? "Updating..." : "Save Changes"}
                                </button>
                            </div>
                        </form>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
};

export default RenameModal;
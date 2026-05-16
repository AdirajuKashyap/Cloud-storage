import React, { useState, useEffect } from 'react';
import { X, Folder, HardDrive, Check } from 'lucide-react';
import api from '../../api/axios';
import { motion, AnimatePresence } from 'framer-motion';

const MoveModal = ({ isOpen, onClose, item, isFolder }) => {
    const [folders, setFolders] = useState([]);
    const [selectedFolder, setSelectedFolder] = useState(null);
    const [loading, setLoading] = useState(false);
    const [fetching, setFetching] = useState(true);

    useEffect(() => {
        fetchAllFolders();
    }, []);

    const fetchAllFolders = async () => {
        try {
            const rootRes = await api.get('/folders');
            setFolders(rootRes.data.data.folders.filter(f => f._id !== item._id));
        } catch (error) {
            console.error('Failed to fetch folders');
        } finally {
            setFetching(false);
        }
    };

    const handleMove = async () => {
        setLoading(true);
        try {
            const endpoint = isFolder ? `/folders/move/${item._id}` : `/files/move/${item._id}`;
            const body = isFolder ? { parentFolder: selectedFolder } : { folderId: selectedFolder };
            await api.patch(endpoint, body);
            onClose();
            window.location.reload();
        } catch (error) {
            alert('Failed to move item');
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
                        className="bg-white dark:bg-slate-900 w-full max-w-md rounded-[2rem] overflow-hidden flex flex-col max-h-[80vh] shadow-2xl border border-slate-100 dark:border-slate-800"
                    >
                        <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
                            <h2 className="text-xl font-black text-slate-900 dark:text-slate-100 tracking-tight">Move to Folder</h2>
                            <button onClick={onClose} className="text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 transition-colors">
                                <X className="w-6 h-6" />
                            </button>
                        </div>

                        <div className="flex-1 overflow-y-auto p-6 space-y-3">
                            <button
                                onClick={() => setSelectedFolder(null)}
                                className={`w-full flex items-center gap-4 p-4 rounded-2xl transition-all border ${selectedFolder === null ? 'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-400 shadow-sm' : 'bg-slate-50 dark:bg-slate-950/50 border-transparent text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800'}`}
                            >
                                <div className={`p-2 rounded-lg ${selectedFolder === null ? 'bg-blue-600 text-white' : 'bg-slate-200 dark:bg-slate-800 text-slate-400 dark:text-slate-500'}`}>
                                    <HardDrive className="w-5 h-5" />
                                </div>
                                <span className="font-bold text-sm">My Cloud (Root)</span>
                                {selectedFolder === null && <Check className="w-5 h-5 ml-auto" />}
                            </button>

                            <div className="h-px bg-slate-100 dark:bg-slate-800 my-4" />
                            {fetching ? (
                                <div className="py-10 text-center text-slate-400 text-xs font-black uppercase tracking-widest animate-pulse">Scanning directories...</div>
                            ) : folders.length === 0 ? (
                                <div className="py-10 text-center text-slate-400 text-xs font-bold italic">No destination folders found</div>
                            ) : (
                                folders.map(folder => (
                                    <button
                                        key={folder._id}
                                        onClick={() => setSelectedFolder(folder._id)}
                                        className={`w-full flex items-center gap-4 p-4 rounded-2xl transition-all border ${selectedFolder === folder._id ? 'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-400 shadow-sm' : 'bg-slate-50 dark:bg-slate-950/50 border-transparent text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800'}`}
                                    >
                                        <div className={`p-2 rounded-lg ${selectedFolder === folder._id ? 'bg-blue-600 text-white' : 'bg-slate-200 dark:bg-slate-800 text-slate-400 dark:text-slate-500'}`}>
                                            <Folder className="w-5 h-5" />
                                        </div>
                                        <span className="font-bold text-sm truncate">{folder.name}</span>
                                        {selectedFolder === folder._id && <Check className="w-5 h-5 ml-auto" />}
                                    </button>
                                ))
                            )}
                        </div>

                        <div className="p-6 border-t border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/50 flex gap-4">
                            <button
                                onClick={onClose}
                                className="flex-1 py-4 px-6 rounded-2xl border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 font-bold hover:bg-white dark:hover:bg-slate-800 transition-all text-sm"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleMove}
                                disabled={loading || fetching}
                                className="flex-1 py-4 px-6 rounded-2xl bg-blue-600 text-white font-black uppercase tracking-widest text-[10px] hover:bg-blue-700 transition-all disabled:opacity-50 shadow-lg shadow-blue-600/20"
                            >
                                {loading ? "Relocating..." : "Move Here"}
                            </button>
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
};

export default MoveModal;
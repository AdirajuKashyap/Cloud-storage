import React, { useState, useEffect } from 'react';
import { Folder, File, Grid, List as ListIcon, Cloud, RotateCcw, Trash2, Star, MoreVertical, ExternalLink, Download, CheckCircle2, XCircle } from 'lucide-react';
import api from '../../api/axios';
import { format } from 'date-fns';
import ActionMenu from './ActionMenu';
import handleDownload from '../../utils/downloadHelper';
import { useNotification } from '../../context/NotificationContext';
import { motion, AnimatePresence } from 'framer-motion';

const FileItem = ({ item, isFolder, isListView, onClick, onDelete, onRename, onShare, onPreview, onMove, onStar, onRestore, onPermanentDelete, isTrash, isSelected, onSelect }) => {
    const getThumbnail = (url) => {
        if (!url) return null;
        if (!item.type?.startsWith('image')) return null;
        return url.replace('/upload/', '/upload/c_thumb,w_200,h_200,g_face/');
    };

    const thumbnail = !isFolder ? getThumbnail(item.url) : null;

    if (isListView) {
        return (
            <div
                onClick={(e) => {
                    if (e.target.closest('.select-btn')) return;
                    if (!e.target.closest('button')) isFolder ? onClick(item) : onPreview(item);
                }}
                className={`group flex items-center gap-4 px-4 py-2 border-b border-slate-100 dark:border-slate-800/50 hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-all cursor-pointer ${isSelected ? 'bg-blue-50/50 dark:bg-blue-900/10' : ''}`}
            >
                <div className="w-8 flex justify-center">
                    <button
                        onClick={(e) => { e.stopPropagation(); onSelect(item._id); }}
                        className={`select-btn p-1 rounded-md transition-all ${isSelected ? 'text-blue-600' : 'opacity-0 group-hover:opacity-100 text-slate-300'}`}
                    >
                        <CheckCircle2 size={18} fill={isSelected ? 'currentColor' : 'none'} className={isSelected ? 'text-blue-600' : ''} />
                    </button>
                </div>

                <div className="w-10 flex justify-center">
                    {isFolder ? (
                        <Folder className="w-5 h-5 text-slate-500 fill-current opacity-40" />
                    ) : thumbnail ? (
                        <img src={thumbnail} alt="" className="w-8 h-8 rounded object-cover shadow-sm" />
                    ) : (
                        <File className="w-5 h-5 text-slate-400" />
                    )}
                </div>
                <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                        <span className="text-sm font-medium text-slate-700 dark:text-slate-200 truncate">{isFolder ? item.name : item.fileName}</span>
                        {item.isStarred && <Star className="w-3 h-3 text-amber-500 fill-current" />}
                    </div>
                </div>

                <div className="w-32 hidden md:block text-[12px] text-slate-500">
                    {format(new Date(item.updatedAt || item.createdAt), 'MMM d, yyyy')}
                </div>

                <div className="w-24 hidden sm:block text-[12px] text-slate-500 text-right">
                    {isFolder ? '--' : `${(item.size / (1024 * 1024)).toFixed(1)} MB`}
                </div>

                <div className="w-20 flex justify-end">
                    {!isTrash ? (
                        <ActionMenu
                            isFolder={isFolder}
                            isStarred={item.isStarred}
                            onDelete={() => onDelete(item._id, isFolder)}
                            onRename={() => onRename(item)}
                            onDownload={() => !isFolder && handleDownload(item._id, item.fileName)}
                            onShare={() => onShare(item)}
                            onMove={() => onMove(item)}
                            onStar={() => onStar(item._id, isFolder)}
                        />
                    ) : (
                        <div className="flex items-center gap-1">
                            <button onClick={(e) => { e.stopPropagation(); onRestore(item._id, isFolder); }} className="p-2 text-slate-400 hover:text-blue-600 rounded-full hover:bg-slate-100 transition-all" title="Restore"><RotateCcw size={16} /></button>
                            <button onClick={(e) => { e.stopPropagation(); onPermanentDelete(item._id, isFolder); }} className="p-2 text-slate-400 hover:text-red-600 rounded-full hover:bg-slate-100 transition-all" title="Delete Forever"><Trash2 size={16} /></button>
                        </div>
                    )}
                </div>
            </div>
        );
    }

    return (
        <div
            onClick={(e) => {
                if (e.target.closest('.select-btn')) return;
                if (!e.target.closest('button')) isFolder ? onClick(item) : onPreview(item);
            }}
            className={`group relative flex flex-col p-4 bg-white dark:bg-slate-900 border rounded-2xl hover:shadow-xl hover:shadow-slate-200/50 dark:hover:shadow-none hover:bg-slate-50 dark:hover:bg-slate-800 transition-all cursor-pointer ${isSelected ? 'border-blue-500 ring-1 ring-blue-500 bg-blue-50/30' : 'border-slate-200 dark:border-slate-800'}`}
        >
            <div className="absolute top-2 right-2 z-10 flex items-center gap-1">
                <button
                    onClick={(e) => { e.stopPropagation(); onSelect(item._id); }}
                    className={`select-btn p-1 rounded-lg transition-all ${isSelected ? 'text-blue-600' : 'opacity-0 group-hover:opacity-100 text-slate-300 hover:text-slate-600'}`}
                >
                    <CheckCircle2 size={16} fill={isSelected ? 'currentColor' : 'none'} />
                </button>
                {!isTrash ? (
                    <ActionMenu
                        isFolder={isFolder}
                        isStarred={item.isStarred}
                        onDelete={() => onDelete(item._id, isFolder)}
                        onRename={() => onRename(item)}
                        onDownload={() => !isFolder && handleDownload(item._id, item.fileName)}
                        onShare={() => onShare(item)}
                        onMove={() => onMove(item)}
                        onStar={() => onStar(item._id, isFolder)}
                    />
                ) : (
                    <div className="flex items-center gap-1">
                        <button onClick={(e) => { e.stopPropagation(); onRestore(item._id, isFolder); }} className="p-1.5 text-slate-400 hover:text-blue-600 rounded-full hover:bg-white dark:hover:bg-slate-700 shadow-sm" title="Restore"><RotateCcw size={14} /></button>
                        <button onClick={(e) => { e.stopPropagation(); onPermanentDelete(item._id, isFolder); }} className="p-1.5 text-slate-400 hover:text-red-600 rounded-full hover:bg-white dark:hover:bg-slate-700 shadow-sm" title="Delete Forever"><Trash2 size={14} /></button>
                    </div>
                )}
            </div>

            <div className="flex flex-col items-center py-6">
                <div className="w-20 h-20 flex items-center justify-center mb-4 transition-transform group-hover:scale-105">
                    {isFolder ? (
                        <div className="relative">
                            <Folder className="w-16 h-16 text-blue-600 fill-current opacity-10" />
                            <Folder className="w-12 h-12 text-blue-500 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 fill-current opacity-20" />
                        </div>
                    ) : thumbnail ? (
                        <img src={thumbnail} alt="" className="w-20 h-20 rounded-xl object-cover shadow-lg border-2 border-white dark:border-slate-700" />
                    ) : (
                        <div className="relative">
                            <File className="w-14 h-14 text-slate-300" />
                            <div className="absolute bottom-2 right-2 bg-blue-600 rounded-sm px-1 py-0.5 text-[8px] text-white font-bold uppercase">
                                {item.type?.split('/')[1]?.toUpperCase() || 'FILE'}
                            </div>
                        </div>
                    )}
                </div>
                <div className="w-full px-2 text-center">
                    <div className="flex items-center justify-center gap-1 mb-1">
                        <span className="text-[13px] font-bold text-slate-700 dark:text-slate-200 truncate max-w-full">{isFolder ? item.name : item.fileName}</span>
                        {item.isStarred && <Star size={10} className="text-amber-500 fill-current" />}
                    </div>
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">
                        {isFolder ? 'Folder' : `${(item.size / (1024 * 1024)).toFixed(1)} MB`}
                    </p>
                </div>
            </div>
        </div>
    );
};

const FileExplorer = ({ folderId, onFolderClick, searchQuery, view, isListView, onPreview, onShare, onRename, onMove }) => {
    const { showNotification } = useNotification();
    const [items, setItems] = useState({ folders: [], files: [] });
    const [loading, setLoading] = useState(true);
    const [selectedIds, setSelectedIds] = useState([]);

    useEffect(() => {
        fetchData();
        setSelectedIds([]);
    }, [folderId, searchQuery, view]);

    const fetchData = async () => {
        setLoading(true);
        try {
            let res;
            if (searchQuery) {
                res = await api.get(`/files/search?q=${searchQuery}`);
            } else if (view === 'trash') {
                res = await api.get(`/folders?showTrash=true`);
            } else if (view === 'recent') {
                res = await api.get(`/folders?view=recent`);
            } else if (view === 'shared') {
                res = await api.get(`/folders/shared`);
            } else if (view === 'starred') {
                res = await api.get(`/folders/starred`);
            } else {
                res = await api.get(`/folders?parentFolder=${folderId || ''}`);
            }
            setItems(res.data.data);
        } catch (error) {
            console.error('Failed to fetch files', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSelect = (id) => {
        setSelectedIds(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);
    };

    const handleBatchDelete = async () => {
        if (!window.confirm(`Move ${selectedIds.length} items to trash?`)) return;
        try {
            for (const id of selectedIds) {
                const isFolder = items.folders.some(f => f._id === id);
                await api.delete(isFolder ? `/folders/${id}` : `/files/${id}`);
            }
            showNotification(`${selectedIds.length} items moved to trash`, 'success');
            setSelectedIds([]);
            fetchData();
        } catch (err) {
            showNotification('Failed to delete some items', 'error');
        }
    };

    const handleStar = async (id, isFolder) => {
        try {
            await api.patch(isFolder ? `/folders/star/${id}` : `/files/star/${id}`);
            fetchData();
        } catch (error) {
            console.error('Failed to star item');
        }
    };

    const handleDelete = async (id, isFolder) => {
        if (!window.confirm(`Move this ${isFolder ? 'folder' : 'file'} to trash?`)) return;
        try {
            await api.delete(isFolder ? `/folders/${id}` : `/files/${id}`);
            fetchData();
        } catch (error) {
            alert('Could not move item to trash');
        }
    };

    const handleRestore = async (id, isFolder) => {
        try {
            const res = await api.patch(isFolder ? `/folders/restore/${id}` : `/files/restore/${id}`);
            if (res.data.status === 'success') {
                showNotification(`Item restored successfully`, 'success');
                fetchData();
            }
        } catch (error) {
            showNotification(error.response?.data?.message || 'Failed to restore item', 'error');
        }
    };

    const handlePermanentDelete = async (id, isFolder) => {
        if (!window.confirm(`Permanently delete this ${isFolder ? 'folder' : 'file'}? This action cannot be undone.`)) return;
        try {
            const res = await api.delete(isFolder ? `/folders/permanent/${id}` : `/files/permanent/${id}`);
            if (res.data.status === 'success') {
                showNotification(`Item deleted permanently`, 'success');
                fetchData();
            }
        } catch (error) {
            showNotification(error.response?.data?.message || 'Could not delete item permanently', 'error');
        }
    };

    if (loading) return (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-6">
            {[...Array(6)].map((_, i) => (
                <div key={i} className="h-40 rounded-3xl bg-slate-100 dark:bg-slate-900 animate-pulse" />
            ))}
        </div>
    );

    const hasItems = items.folders.length > 0 || items.files.length > 0;

    return (
        <div className="relative">
            <AnimatePresence>
                {selectedIds.length > 0 && (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 20 }}
                        className="fixed bottom-10 left-1/2 -translate-x-1/2 z-50 flex items-center gap-6 px-8 py-4 bg-slate-900 text-white rounded-[2rem] shadow-2xl border border-slate-700/50"
                    >
                        <div className="flex items-center gap-3 pr-6 border-r border-slate-700">
                            <span className="text-sm font-black text-blue-400">{selectedIds.length}</span>
                            <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Items Selected</span>
                        </div>
                        <div className="flex items-center gap-4">
                            <button onClick={handleBatchDelete} className="flex items-center gap-2 hover:text-red-400 transition-colors">
                                <Trash2 size={18} />
                                <span className="text-[10px] font-black uppercase tracking-widest">Move to Trash</span>
                            </button>
                            <div className="w-px h-4 bg-slate-700" />
                            <button onClick={() => setSelectedIds([])} className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors">
                                <XCircle size={18} />
                                <span className="text-[10px] font-black uppercase tracking-widest">Clear</span>
                            </button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            <div className={isListView ? "flex flex-col bg-white dark:bg-slate-900/20 rounded-[2rem] border border-slate-100 dark:border-slate-800/50 overflow-hidden" : "grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-6"}>
                {items.folders.map(folder => (
                    <FileItem
                        key={folder._id}
                        item={folder}
                        isFolder={true}
                        isListView={isListView}
                        onClick={() => onFolderClick(folder)}
                        onDelete={handleDelete}
                        onRename={onRename}
                        onShare={onShare}
                        onPreview={onPreview}
                        onMove={onMove}
                        onStar={handleStar}
                        onRestore={handleRestore}
                        onPermanentDelete={handlePermanentDelete}
                        isTrash={view === 'trash'}
                        isSelected={selectedIds.includes(folder._id)}
                        onSelect={handleSelect}
                    />
                ))}
                {items.files.map(file => (
                    <FileItem
                        key={file._id}
                        item={file}
                        isFolder={false}
                        isListView={isListView}
                        onClick={() => onPreview(file)}
                        onDelete={handleDelete}
                        onRename={onRename}
                        onShare={onShare}
                        onPreview={onPreview}
                        onMove={onMove}
                        onStar={handleStar}
                        onRestore={handleRestore}
                        onPermanentDelete={handlePermanentDelete}
                        isTrash={view === 'trash'}
                        isSelected={selectedIds.includes(file._id)}
                        onSelect={handleSelect}
                    />
                ))}
                {!hasItems && (
                    <div className="col-span-full py-32 text-center">
                        <div className="w-20 h-20 rounded-full bg-slate-50 dark:bg-slate-900 flex items-center justify-center mx-auto mb-6">
                            <Cloud className="w-10 h-10 text-slate-200" />
                        </div>
                        <h3 className="text-slate-900 dark:text-slate-100 font-bold mb-1">Your space is empty</h3>
                        <p className="text-xs text-slate-400 font-medium">Upload files or create folders to get started</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default FileExplorer;
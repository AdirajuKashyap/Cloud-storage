import React, { useState, useEffect } from 'react';
import { X, Link as LinkIcon, Copy, Check, Calendar, Shield, AlertCircle, Search, UserX, CheckCircle } from 'lucide-react';
import api from '../../api/axios';
import { motion, AnimatePresence } from 'framer-motion';
import { useNotification } from '../../context/NotificationContext';

const ShareModal = ({ isOpen, onClose, item }) => {
    const { showNotification } = useNotification();
    const [activeSection, setActiveSection] = useState('people');
    const [permission, setPermission] = useState('view');
    const [expiresAt, setExpiresAt] = useState('');
    const [shareUrl, setShareUrl] = useState('');
    const [loading, setLoading] = useState(false);
    const [copied, setCopied] = useState(false);
    const [error, setError] = useState(null);
    const [successMsg, setSuccessMsg] = useState(null);

    const [searchQuery, setSearchQuery] = useState('');
    const [searchResults, setSearchResults] = useState([]);
    const [searching, setSearching] = useState(false);
    const [noResults, setNoResults] = useState(false);
    const [selectedUsers, setSelectedUsers] = useState([]);

    useEffect(() => {
        if (isOpen) {
            setError(null);
            setSuccessMsg(null);
            setSelectedUsers([]);
            setSearchQuery('');
            setSearchResults([]);
            setShareUrl('');
        }
    }, [isOpen]);

    useEffect(() => {
        const timer = setTimeout(() => {
            if (searchQuery.length > 2) {
                handleSearch();
            } else {
                setSearchResults([]);
                setNoResults(false);
            }
        }, 300);
        return () => clearTimeout(timer);
    }, [searchQuery]);

    const handleSearch = async () => {
        setSearching(true);
        setNoResults(false);
        try {
            const res = await api.get(`/auth/search?q=${searchQuery}`);
            const results = res.data.data || [];
            setSearchResults(results);
            setNoResults(results.length === 0);
        } catch (err) {
            console.error('Search failed', err);
            setSearchResults([]);
        } finally {
            setSearching(false);
        }
    };

    const handleAddUser = (user) => {
        if (!selectedUsers.find(u => u._id === user._id)) {
            setSelectedUsers([...selectedUsers, user]);
        }
        setSearchQuery('');
        setSearchResults([]);
        setNoResults(false);
        setError(null);
    };

    const handleShareWithPeople = async () => {
        if (selectedUsers.length === 0) return;
        setLoading(true);
        setError(null);
        setSuccessMsg(null);
        const errors = [];
        let successCount = 0;

        try {
            const endpoint = item.fileName ? 'files' : 'folders';
            for (const user of selectedUsers) {
                try {
                    await api.post(`/${endpoint}/share/${item._id}`, {
                        email: user.email,
                        permission
                    });
                    successCount++;
                } catch (err) {
                    const msg = err.response?.data?.message || `Failed to share with ${user.email}`;
                    errors.push(msg);
                }
            }

            if (errors.length > 0) {
                setError(errors.join(', '));
            }

            if (successCount > 0) {
                showNotification(`Successfully shared with ${successCount} ${successCount === 1 ? 'person' : 'people'}`, 'success');
                setSelectedUsers([]);
                if (errors.length === 0) onClose();
            }
        } finally {
            setLoading(false);
        }
    };

    const handleCreateLink = async () => {
        if (!item?._id) return;
        setLoading(true);
        setError(null);
        try {
            const res = await api.post('/shares', {
                fileId: item._id,
                permission,
                expiresAt: expiresAt || null
            });
            setShareUrl(res.data.data.shareUrl);
        } catch (error) {
            setError(error.response?.data?.message || 'Failed to generate link');
        } finally {
            setLoading(false);
        }
    };

    const copyToClipboard = () => {
        navigator.clipboard.writeText(shareUrl);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        className="bg-white dark:bg-slate-900 w-full max-w-lg rounded-[2.5rem] overflow-hidden shadow-2xl border border-slate-100 dark:border-slate-800"
                    >
                        <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
                            <h2 className="text-xl font-black text-slate-900 dark:text-slate-100 tracking-tight">Share Resource</h2>
                            <button onClick={onClose} className="text-slate-400 hover:text-slate-900 transition-colors">
                                <X className="w-6 h-6" />
                            </button>
                        </div>

                        <div className="flex border-b border-slate-100 dark:border-slate-800">
                            <button
                                onClick={() => setActiveSection('people')}
                                className={`flex-1 py-4 text-[11px] font-black uppercase tracking-[0.2em] transition-colors ${activeSection === 'people' ? 'text-blue-600 border-b-2 border-blue-600 bg-blue-50/30' : 'text-slate-400 hover:text-slate-600'}`}
                            >
                                Share with people
                            </button>
                            <button
                                onClick={() => setActiveSection('link')}
                                className={`flex-1 py-4 text-[11px] font-black uppercase tracking-[0.2em] transition-colors ${activeSection === 'link' ? 'text-blue-600 border-b-2 border-blue-600 bg-blue-50/30' : 'text-slate-400 hover:text-slate-600'}`}
                            >
                                Get shareable link
                            </button>
                        </div>

                        <div className="p-8">
                            {activeSection === 'people' ? (
                                <div className="space-y-6">
                                    <AnimatePresence>
                                        {error && (
                                            <motion.div
                                                initial={{ opacity: 0, y: -10 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                exit={{ opacity: 0 }}
                                                className="flex items-start gap-3 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-2xl"
                                            >
                                                <AlertCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
                                                <div>
                                                    <p className="text-sm font-bold text-red-700 dark:text-red-400">Could not share</p>
                                                    <p className="text-xs text-red-500 dark:text-red-500 mt-0.5">{error}</p>
                                                    {error.includes('not found') && (
                                                        <p className="text-xs text-red-500 mt-1">
                                                            💡 The recipient must have a Shnoor Cloud account to receive shared files.
                                                        </p>
                                                    )}
                                                </div>
                                            </motion.div>
                                        )}
                                    </AnimatePresence>

                                    <div className="relative">
                                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-300" />
                                        <input
                                            type="text"
                                            value={searchQuery}
                                            onChange={(e) => setSearchQuery(e.target.value)}
                                            placeholder="Search by name or email..."
                                            className="w-full bg-slate-50 dark:bg-slate-950/50 border border-slate-100 dark:border-slate-800 rounded-2xl py-4 pl-12 pr-4 text-sm font-bold focus:outline-none focus:ring-2 focus:ring-blue-600/20 transition-all"
                                        />

                                        <AnimatePresence>
                                            {(searchResults.length > 0 || noResults || searching) && searchQuery.length > 2 && (
                                                <motion.div
                                                    initial={{ opacity: 0, y: 10 }}
                                                    animate={{ opacity: 1, y: 0 }}
                                                    exit={{ opacity: 0, y: 5 }}
                                                    className="absolute top-full left-0 right-0 mt-2 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl shadow-xl z-10 overflow-hidden"
                                                >
                                                    {searching ? (
                                                        <div className="p-4 text-center text-sm text-slate-400 font-medium">Searching...</div>
                                                    ) : noResults ? (
                                                        <div className="p-4 flex items-center gap-3">
                                                            <UserX className="w-8 h-8 text-slate-300 shrink-0" />
                                                            <div>
                                                                <p className="text-sm font-bold text-slate-700 dark:text-slate-300">No user found</p>
                                                                <p className="text-xs text-slate-400 mt-0.5">
                                                                    <span className="font-semibold text-slate-600 dark:text-slate-300">"{searchQuery}"</span> is not registered on Shnoor Cloud yet.
                                                                </p>
                                                            </div>
                                                        </div>
                                                    ) : (
                                                        searchResults.map(user => (
                                                            <button
                                                                key={user._id}
                                                                onClick={() => handleAddUser(user)}
                                                                className="w-full flex items-center gap-3 p-4 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors text-left"
                                                            >
                                                                <div className="w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900/20 flex items-center justify-center text-blue-600 font-bold text-xs shrink-0">
                                                                    {(user.name?.[0] || user.email?.[0] || '?').toUpperCase()}
                                                                </div>
                                                                <div>
                                                                    <p className="text-sm font-bold text-slate-900 dark:text-slate-100">{user.name}</p>
                                                                    <p className="text-[10px] text-slate-400">{user.email}</p>
                                                                </div>
                                                                <CheckCircle className="w-4 h-4 text-blue-400 ml-auto opacity-0 group-hover:opacity-100" />
                                                            </button>
                                                        ))
                                                    )}
                                                </motion.div>
                                            )}
                                        </AnimatePresence>
                                    </div>

                                    {selectedUsers.length > 0 && (
                                        <div className="flex flex-wrap gap-2">
                                            {selectedUsers.map(user => (
                                                <div key={user._id} className="flex items-center gap-2 bg-blue-50 dark:bg-blue-900/20 px-3 py-1.5 rounded-full border border-blue-100 dark:border-blue-800">
                                                    <div className="w-4 h-4 bg-blue-600 rounded-full flex items-center justify-center text-white text-[8px] font-bold">
                                                        {(user.name?.[0] || user.email?.[0] || '?').toUpperCase()}
                                                    </div>
                                                    <span className="text-[11px] font-bold text-blue-600">{user.email}</span>
                                                    <button
                                                        onClick={() => setSelectedUsers(selectedUsers.filter(u => u._id !== user._id))}
                                                        className="text-blue-400 hover:text-blue-600"
                                                    >
                                                        <X size={14} />
                                                    </button>
                                                </div>
                                            ))}
                                        </div>
                                    )}

                                    <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-950/50 rounded-2xl border border-slate-100 dark:border-slate-800">
                                        <div className="flex items-center gap-3">
                                            <Shield className="w-5 h-5 text-slate-400" />
                                            <span className="text-xs font-bold text-slate-600 dark:text-slate-400">Recipient Permissions</span>
                                        </div>
                                        <select
                                            value={permission}
                                            onChange={(e) => setPermission(e.target.value)}
                                            className="bg-transparent text-xs font-black text-blue-600 uppercase tracking-widest focus:outline-none"
                                        >
                                            <option value="view">Can View</option>
                                            <option value="edit">Can Edit</option>
                                        </select>
                                    </div>

                                    <button
                                        onClick={handleShareWithPeople}
                                        disabled={selectedUsers.length === 0 || loading}
                                        className="w-full py-5 bg-blue-600 text-white font-black rounded-2xl hover:bg-blue-700 transition-all shadow-xl shadow-blue-500/20 disabled:opacity-50 uppercase tracking-[0.2em] text-[10px]"
                                    >
                                        {loading ? 'Sharing...' : `Send Invitation${selectedUsers.length > 1 ? ` (${selectedUsers.length})` : ''}`}
                                    </button>
                                </div>
                            ) : (
                                <div className="space-y-8">
                                    {!shareUrl ? (
                                        <>
                                            <div>
                                                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4 ml-1">Expiry Date (Optional)</label>
                                                <div className="relative">
                                                    <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-300" />
                                                    <input
                                                        type="date"
                                                        value={expiresAt}
                                                        onChange={(e) => setExpiresAt(e.target.value)}
                                                        className="w-full bg-slate-50 dark:bg-slate-950/50 border border-slate-100 dark:border-slate-800 rounded-2xl py-4 pl-12 pr-4 text-sm font-bold focus:outline-none focus:ring-2 focus:ring-blue-600/10 transition-all"
                                                    />
                                                </div>
                                            </div>
                                            {error && (
                                                <div className="flex items-center gap-2 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl">
                                                    <AlertCircle className="w-4 h-4 text-red-500 shrink-0" />
                                                    <p className="text-xs text-red-600 dark:text-red-400 font-medium">{error}</p>
                                                </div>
                                            )}
                                            <button
                                                onClick={handleCreateLink}
                                                disabled={loading}
                                                className="w-full py-5 bg-blue-600 text-white font-black rounded-2xl hover:bg-blue-700 transition-all shadow-xl shadow-blue-600/20 disabled:opacity-50 uppercase tracking-[0.2em] text-[10px]"
                                            >
                                                {loading ? 'Generating...' : 'Generate Public Link'}
                                            </button>
                                        </>
                                    ) : (
                                        <div className="text-center py-4">
                                            <div className="bg-emerald-50 dark:bg-emerald-900/20 w-20 h-20 rounded-[2rem] flex items-center justify-center mx-auto mb-6">
                                                <LinkIcon className="w-8 h-8 text-emerald-500" />
                                            </div>
                                            <h3 className="text-2xl font-black text-slate-900 dark:text-slate-100 mb-2 tracking-tight">Link Ready!</h3>
                                            <div className="flex gap-2 bg-slate-50 dark:bg-slate-950 p-2 rounded-2xl border border-slate-100 dark:border-slate-800 items-center mt-8">
                                                <input
                                                    readOnly
                                                    type="text"
                                                    value={shareUrl}
                                                    className="bg-transparent border-none flex-1 px-3 text-sm text-slate-600 dark:text-slate-300 font-bold focus:outline-none"
                                                />
                                                <button
                                                    onClick={copyToClipboard}
                                                    className="bg-blue-600 p-4 rounded-xl hover:bg-blue-700 transition-all text-white shadow-lg shadow-blue-500/20"
                                                >
                                                    {copied ? <Check className="w-5 h-5" /> : <Copy className="w-5 h-5" />}
                                                </button>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
};

export default ShareModal;
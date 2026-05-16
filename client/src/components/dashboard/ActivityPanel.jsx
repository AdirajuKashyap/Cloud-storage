import React, { useState, useEffect } from 'react';
import { Clock, Info, FileText, User, Calendar, HardDrive, Tag } from 'lucide-react';
import api from '../../api/axios';
import { formatDistanceToNow, format } from 'date-fns';

const ActivityPanel = ({ item }) => {
    const [activities, setActivities] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('activity');

    useEffect(() => {
        fetchActivities();
    }, []);

    const fetchActivities = async () => {
        try {
            const res = await api.get('/activities');
            setActivities(res.data.data);
        } catch (error) {
            console.error('Failed to fetch activities');
        } finally {
            setLoading(false);
        }
    };

    return (
        <aside className="w-80 bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800 flex flex-col h-full hidden 2xl:flex transition-all">
            <div className="flex border-b border-slate-200 dark:border-slate-800">
                <button
                    onClick={() => setActiveTab('details')}
                    className={`flex-1 py-4 text-sm font-medium transition-colors ${activeTab === 'details' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-slate-500 hover:text-slate-700'}`}
                >
                    Details
                </button>
                <button
                    onClick={() => setActiveTab('activity')}
                    className={`flex-1 py-4 text-sm font-medium transition-colors ${activeTab === 'activity' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-slate-500 hover:text-slate-700'}`}
                >
                    Activity
                </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6">
                {activeTab === 'details' ? (
                    <div className="space-y-8">
                        {item ? (
                            <>
                                <div className="flex flex-col items-center">
                                    <div className="w-20 h-20 bg-slate-50 dark:bg-slate-800 rounded-xl flex items-center justify-center mb-4">
                                        <FileText className="w-10 h-10 text-slate-400" />
                                    </div>
                                    <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 text-center truncate w-full px-4">{item.fileName || item.name}</h3>
                                </div>

                                <div className="space-y-4">
                                    <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-100 dark:border-slate-800 pb-2">Properties</h4>
                                    <div className="space-y-3">
                                        <div className="flex justify-between text-[12px]">
                                            <span className="text-slate-500 flex items-center gap-2"><Tag size={14} /> Type</span>
                                            <span className="text-slate-900 dark:text-slate-100 font-medium">{item.type || 'Folder'}</span>
                                        </div>
                                        <div className="flex justify-between text-[12px]">
                                            <span className="text-slate-500 flex items-center gap-2"><HardDrive size={14} /> Size</span>
                                            <span className="text-slate-900 dark:text-slate-100 font-medium">{item.size ? `${(item.size / 1024).toFixed(1)} KB` : '--'}</span>
                                        </div>
                                        <div className="flex justify-between text-[12px]">
                                            <span className="text-slate-500 flex items-center gap-2"><Calendar size={14} /> Modified</span>
                                            <span className="text-slate-900 dark:text-slate-100 font-medium">{format(new Date(item.updatedAt || Date.now()), 'MMM d, yyyy')}</span>
                                        </div>
                                    </div>
                                </div>
                            </>
                        ) : (
                            <div className="flex flex-col items-center justify-center py-20 text-center opacity-40">
                                <Info className="w-12 h-12 mb-4" />
                                <p className="text-sm font-medium">Select a file or folder to view its details</p>
                            </div>
                        )}
                    </div>
                ) : (
                    <div className="space-y-6">
                        {loading ? (
                            <div className="space-y-4 animate-pulse">
                                {[...Array(6)].map((_, i) => (
                                    <div key={i} className="h-12 bg-slate-50 dark:bg-slate-800 rounded-lg" />
                                ))}
                            </div>
                        ) : (
                            activities.map((activity) => (
                                <div key={activity._id} className="relative pl-6 pb-6 border-l border-slate-100 dark:border-slate-800 last:border-0 last:pb-0">
                                    <div className="absolute left-[-5px] top-1 w-2 h-2 rounded-full bg-blue-500" />
                                    <div className="flex items-start gap-3">
                                        <div className="w-6 h-6 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
                                            <User size={12} className="text-slate-500" />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <p className="text-[12px] text-slate-700 dark:text-slate-200 leading-tight">
                                                <span className="font-bold">You</span> {activity.details}
                                            </p>
                                            <span className="text-[10px] text-slate-400 mt-1 block">
                                                {formatDistanceToNow(new Date(activity.createdAt), { addSuffix: true })}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                )}
            </div>
        </aside>
    );
};

export default ActivityPanel;
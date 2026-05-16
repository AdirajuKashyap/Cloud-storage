import React, { useState, useEffect } from 'react';
import { HardDrive, Package } from 'lucide-react';
import api from '../../api/axios';

const StorageInfo = () => {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchStats();
    }, []);

    const fetchStats = async () => {
        try {
            const res = await api.get('/files/stats');
            setStats(res.data.data);
        } catch (error) {
            console.error('Failed to fetch storage stats');
        } finally {
            setLoading(false);
        }
    };

    const formatSize = (bytes) => {
        if (!bytes) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    };

    if (loading) return <div className="text-xs text-slate-400 font-medium">Analyzing storage...</div>;

    const totalUsed = stats?.totalSize || 0;
    const limit = 10 * 1024 * 1024 * 1024;
    const percentage = Math.min((totalUsed / limit) * 100, 100);

    return (
        <div className="max-w-2xl">
            <div className="mb-12">
                <div className="flex items-center justify-between mb-4">
                    <span className="text-[10px] font-black text-slate-900 uppercase tracking-widest">Storage Status</span>
                    <span className="text-[10px] font-black text-slate-900 uppercase tracking-widest">{percentage.toFixed(1)}% used</span>
                </div>
                <div className="w-full h-1 bg-slate-100 rounded-full overflow-hidden mb-4">
                    <div className="h-full bg-slate-900" style={{ width: `${percentage}%` }} />
                </div>
                <p className="text-xs text-slate-500 font-medium">
                    Used {formatSize(totalUsed)} of 10 GB
                </p>
            </div>

            <div className="space-y-6">
                <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-50 pb-2">Breakdown</h3>
                {stats?.breakdown?.map((item, i) => (
                    <div key={i} className="flex items-center justify-between py-1">
                        <div className="flex items-center gap-3">
                            <Package className="w-3.5 h-3.5 text-slate-400" />
                            <span className="text-xs font-bold text-slate-700">{item._id.split('/')[1]?.toUpperCase() || item._id}</span>
                        </div>
                        <span className="text-xs font-medium text-slate-500">{formatSize(item.size)}</span>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default StorageInfo;
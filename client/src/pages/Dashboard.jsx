import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import Sidebar from '../components/layout/Sidebar';
import Header from '../components/layout/Header';
import FileExplorer from '../components/dashboard/FileExplorer';
import ActivityPanel from '../components/dashboard/ActivityPanel';
import UploadModal from '../components/modals/UploadModal';
import CreateFolderModal from '../components/modals/CreateFolderModal';
import PreviewModal from '../components/modals/PreviewModal';
import ShareModal from '../components/modals/ShareModal';
import RenameModal from '../components/modals/RenameModal';
import MoveModal from '../components/modals/MoveModal';
import StorageInfo from '../components/dashboard/StorageInfo';
import Settings from '../components/dashboard/Settings';
import Plans from '../components/dashboard/Plans';
import { useNotification } from '../context/NotificationContext';
import { useSocket } from '../context/SocketContext';
import { ChevronRight, LayoutGrid, List, MoreVertical } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const Dashboard = () => {
    const { user } = useAuth();
    const { showNotification } = useNotification();
    const [currentFolder, setCurrentFolder] = useState(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [view, setView] = useState('all');
    const [isListView, setIsListView] = useState(false);

    const [isUploadOpen, setIsUploadOpen] = useState(false);
    const [isFolderModalOpen, setIsFolderModalOpen] = useState(false);
    const [previewFile, setPreviewFile] = useState(null);
    const [shareFile, setShareFile] = useState(null);
    const [renameItem, setRenameItem] = useState(null);
    const [moveItem, setMoveItem] = useState(null);

    const socket = useSocket();

    useEffect(() => {
        if (!socket) return;

        socket.on('file_uploaded', (file) => showNotification(`File uploaded: ${file.fileName}`, 'success'));
        socket.on('folder_created', (folder) => showNotification(`Folder created: ${folder.name}`, 'success'));
        socket.on('item_deleted', (data) => showNotification(`${data.type} moved to trash`, 'info'));

        return () => {
            socket.off('file_uploaded');
            socket.off('folder_created');
            socket.off('item_deleted');
        };
    }, [socket, showNotification]);

    const [folderPath, setFolderPath] = useState([]);

    const handleFolderClick = (folder) => {
        setView('all');
        setCurrentFolder(folder._id);
        setFolderPath(prev => [...prev, { _id: folder._id, name: folder.name }]);
    };

    const navigateToBreadcrumb = (index) => {
        setView('all');
        if (index === -1) {
            setCurrentFolder(null);
            setFolderPath([]);
        } else {
            const newPath = folderPath.slice(0, index + 1);
            setCurrentFolder(newPath[newPath.length - 1]._id);
            setFolderPath(newPath);
        }
    };

    const renderView = () => {
        if (view === 'storage') return <StorageInfo />;
        if (view === 'settings') return <Settings />;
        if (view === 'plans') return <Plans />;
        return (
            <FileExplorer
                folderId={currentFolder}
                onFolderClick={handleFolderClick}
                searchQuery={searchQuery}
                view={view}
                isListView={isListView}
                onPreview={setPreviewFile}
                onShare={setShareFile}
                onRename={setRenameItem}
                onMove={setMoveItem}
            />
        );
    };

    return (
        <div className="flex h-screen bg-[#f8f9fa] dark:bg-slate-950 text-slate-700 dark:text-slate-200 overflow-hidden font-sans">
            <Sidebar
                view={view}
                onViewChange={(v) => { setView(v); setCurrentFolder(null); setFolderPath([]); }}
                onNewFile={() => setIsUploadOpen(true)}
                onNewFolder={() => setIsFolderModalOpen(true)}
            />
            <div className="flex-1 flex flex-col min-w-0 bg-white dark:bg-slate-900 rounded-tl-[1.5rem] mt-2 mb-2 mr-2 shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden">
                <Header user={user} onSearch={setSearchQuery} />
                <div className="flex-1 flex flex-col min-h-0">
                    <div className="px-6 py-4 flex items-center justify-between border-b border-slate-50 dark:border-slate-800/50">
                        <div className="flex items-center gap-1 text-sm">
                            <button
                                onClick={() => navigateToBreadcrumb(-1)}
                                className="px-2 py-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 hover:text-slate-900 dark:hover:text-slate-200 transition-all font-bold capitalize"
                            >
                                {view === 'all' ? 'My Drive' : view.replace('-', ' ')}
                            </button>
                            {folderPath.map((crumb, i) => (
                                <React.Fragment key={crumb._id}>
                                    <ChevronRight className="w-4 h-4 text-slate-300" />
                                    <button
                                        onClick={() => navigateToBreadcrumb(i)}
                                        className={`px-2 py-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-all font-bold ${i === folderPath.length - 1 ? 'text-slate-900 dark:text-slate-100' : 'text-slate-500 hover:text-slate-900'}`}
                                    >
                                        {crumb.name}
                                    </button>
                                </React.Fragment>
                            ))}
                        </div>

                        <div className="flex items-center gap-2">
                            <div className="flex items-center bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800 p-1 rounded-xl">
                                <button
                                    onClick={() => setIsListView(false)}
                                    className={`p-2 rounded-lg transition-all ${!isListView ? 'bg-white dark:bg-slate-800 shadow-sm text-blue-600' : 'text-slate-500 hover:text-slate-700'}`}
                                >
                                    <LayoutGrid size={16} />
                                </button>
                                <button
                                    onClick={() => setIsListView(true)}
                                    className={`p-2 rounded-lg transition-all ${isListView ? 'bg-white dark:bg-slate-800 shadow-sm text-blue-600' : 'text-slate-500 hover:text-slate-700'}`}
                                >
                                    <List size={16} />
                                </button>
                            </div>
                        </div>
                    </div>

                    <main className="flex-1 overflow-y-auto no-scrollbar p-6">
                        <AnimatePresence mode="wait">
                            <motion.div
                                key={view + (currentFolder || '')}
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                transition={{ duration: 0.15 }}
                            >
                                {renderView()}
                            </motion.div>
                        </AnimatePresence>
                    </main>
                </div>
            </div>

            <ActivityPanel />

            <UploadModal isOpen={isUploadOpen} onClose={() => setIsUploadOpen(false)} folderId={currentFolder} />
            <CreateFolderModal isOpen={isFolderModalOpen} onClose={() => setIsFolderModalOpen(false)} parentFolder={currentFolder} />
            {previewFile && <PreviewModal isOpen={!!previewFile} onClose={() => setPreviewFile(null)} file={previewFile} />}
            {shareFile && <ShareModal isOpen={!!shareFile} onClose={() => setShareFile(null)} item={shareFile} />}
            {renameItem && (
                <RenameModal isOpen={!!renameItem} onClose={() => setRenameItem(null)} item={renameItem} isFolder={!!renameItem.name} />
            )}
            {moveItem && (
                <MoveModal isOpen={!!moveItem} onClose={() => setMoveItem(null)} item={moveItem} isFolder={!!moveItem.name} />
            )}
        </div>
    );
};

export default Dashboard;
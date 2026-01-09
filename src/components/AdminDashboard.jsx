import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, Filter, MessageSquare, CheckCircle, Clock, AlertCircle, Settings } from 'lucide-react';
import AdminSettingsModal from './AdminSettingsModal';

const STATUS_Styles = {
    unread: { bg: 'bg-red-100', text: 'text-red-700', icon: AlertCircle, label: '未読' },
    replied: { bg: 'bg-yellow-100', text: 'text-yellow-700', icon: Clock, label: '返信済' },
    completed: { bg: 'bg-green-100', text: 'text-green-700', icon: CheckCircle, label: '完了' },
};

const AdminDashboard = () => {
    const navigate = useNavigate();
    const [posts, setPosts] = useState([]);
    const [filter, setFilter] = useState('all');
    const [showSettings, setShowSettings] = useState(false);

    useEffect(() => {
        const token = localStorage.getItem('admin_token');
        if (!token) {
            navigate('/login');
            return;
        }

        const fetchPosts = async () => {
            try {
                const res = await fetch('/api/posts');
                if (res.ok) {
                    const data = await res.json();
                    setPosts(data.map(p => {
                        let dateStr = p.created_at;
                        // Handle SQLite default TIMESTAMP format (UTC but missing Z)
                        if (!dateStr.endsWith('Z')) {
                            dateStr = dateStr.replace(' ', 'T') + 'Z';
                        }
                        return {
                            ...p,
                            date: new Date(dateStr).toLocaleString('ja-JP', { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' })
                        };
                    }));
                }
            } catch (error) {
                console.error('Failed to fetch posts', error);
            }
        };
        fetchPosts();
    }, [navigate]);

    const filteredPosts = filter === 'all'
        ? posts
        : posts.filter(post => post.status === filter);

    const handleSettingsUpdate = (newUsername) => {
        if (newUsername) {
            localStorage.setItem('admin_username', newUsername);
            alert('設定を変更しました。次回ログイン時から新しい情報を使用してください。');
        }
    };

    return (
        <div className="space-y-6 px-4">
            {showSettings && (
                <AdminSettingsModal
                    onClose={() => setShowSettings(false)}
                    onUpdate={handleSettingsUpdate}
                />
            )}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <h2 className="text-xl font-bold text-slate-800">管理者ダッシュボード</h2>
                <div className="flex gap-2">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
                        <input
                            type="text"
                            placeholder="検索..."
                            className="pl-9 pr-4 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 w-full sm:w-64"
                        />
                    </div>
                    <button
                        onClick={() => setShowSettings(true)}
                        className="flex items-center gap-2 px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-700 hover:bg-slate-50"
                        title="設定変更"
                    >
                        <Settings className="w-4 h-4" />
                        <span className="hidden sm:inline">設定</span>
                    </button>
                    <button
                        onClick={() => {
                            localStorage.removeItem('admin_token');
                            navigate('/login');
                        }}
                        className="px-4 py-2 bg-slate-800 text-white rounded-lg hover:bg-slate-900 text-sm"
                    >
                        ログアウト
                    </button>
                </div>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200">
                    <div className="text-slate-500 text-sm mb-1">未対応</div>
                    <div className="text-2xl font-bold text-red-600">
                        {posts.filter(p => p.status === 'unread').length}件
                    </div>
                </div>
                <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200">
                    <div className="text-slate-500 text-sm mb-1">今月の投稿</div>
                    <div className="text-2xl font-bold text-slate-800">
                        {posts.filter(p => {
                            const postDate = new Date(p.created_at);
                            const now = new Date();
                            return postDate.getMonth() === now.getMonth() && postDate.getFullYear() === now.getFullYear();
                        }).length}件
                    </div>
                </div>
                <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200">
                    <div className="text-slate-500 text-sm mb-1">解決率</div>
                    <div className="text-2xl font-bold text-green-600">
                        {posts.length > 0
                            ? Math.round((posts.filter(p => p.status === 'completed').length / posts.length) * 100)
                            : 0}%
                    </div>
                </div>
            </div>

            {/* Table */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead className="bg-slate-50 border-b border-slate-200">
                            <tr>
                                <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">ステータス</th>
                                <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">カテゴリー</th>
                                <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">件名</th>
                                <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">投稿日時</th>
                                <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider text-right">アクション</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200">
                            {filteredPosts.map((post) => {
                                const statusStyle = STATUS_Styles[post.status];
                                const StatusIcon = statusStyle.icon;
                                return (
                                    <tr key={post.id} className="hover:bg-slate-50 transition-colors">
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${statusStyle.bg} ${statusStyle.text}`}>
                                                <StatusIcon className="w-3.5 h-3.5" />
                                                {statusStyle.label}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600">
                                            {post.category}
                                        </td>
                                        <td className="px-6 py-4 text-sm text-slate-900 font-medium">
                                            <div className="flex items-center gap-2">
                                                {post.subject}
                                                {post.unreadCount > 0 && (
                                                    <span className="bg-red-500 text-white text-xs px-2 py-0.5 rounded-full animate-pulse">
                                                        +{post.unreadCount}
                                                    </span>
                                                )}
                                            </div>
                                            <div className="text-slate-400 text-xs font-normal truncate max-w-[200px] mt-0.5">
                                                {post.content}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">
                                            {post.date}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                            <Link
                                                to={`/chat/${post.id}`}
                                                className="text-indigo-600 hover:text-indigo-900 inline-flex items-center gap-1"
                                            >
                                                <MessageSquare className="w-4 h-4" />
                                                確認
                                            </Link>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;

import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, MessageSquare, Clock } from 'lucide-react';

const History = () => {
    const navigate = useNavigate();
    const [myPosts, setMyPosts] = useState([]);

    useEffect(() => {
        const loadHistory = async () => {
            try {
                const saved = localStorage.getItem('my_posts');
                const savedPosts = saved ? JSON.parse(saved) : [];

                if (savedPosts.length > 0) {
                    // Extract IDs
                    const ids = savedPosts.map(p => p.id);

                    // Fetch latest status and unread counts from server
                    const res = await fetch('/api/posts/history', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ ids })
                    });

                    if (res.ok) {
                        const serverPosts = await res.json();
                        // Format dates
                        const formatted = serverPosts.map(p => {
                            // Date fix for SQLite
                            let dateStr = p.created_at;
                            if (!dateStr.endsWith('Z')) {
                                dateStr = dateStr.replace(' ', 'T') + 'Z';
                            }
                            return {
                                ...p,
                                date: new Date(dateStr).toLocaleString('ja-JP', { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' })
                            };
                        });
                        setMyPosts(formatted);
                    } else {
                        // Fallback to local if server fails
                        setMyPosts(savedPosts.reverse());
                    }
                }
            } catch (err) {
                console.error('Failed to load history', err);
            }
        };
        loadHistory();
    }, []);

    return (
        <div className="max-w-2xl mx-auto px-4">
            <div className="mb-6">
                <button
                    onClick={() => navigate('/')}
                    className="flex items-center gap-2 text-slate-500 hover:text-slate-800 transition-colors font-medium mb-4"
                >
                    <ArrowLeft className="w-4 h-4" />
                    ホームに戻る
                </button>
                <h2 className="text-2xl font-bold text-slate-800">チャット履歴</h2>
                <p className="text-slate-500 text-sm mt-1">この端末からの過去の投稿履歴です</p>
            </div>

            {myPosts.length === 0 ? (
                <div className="text-center py-12 bg-white rounded-xl shadow-sm border border-slate-200">
                    <p className="text-slate-400 mb-4">まだ投稿履歴がありません</p>
                    <Link to="/submit" className="text-indigo-600 font-bold hover:underline">
                        新規投稿を作成する
                    </Link>
                </div>
            ) : (
                <div className="space-y-4">
                    {myPosts.map((post) => (
                        <Link
                            key={post.id}
                            to={`/chat/${post.id}`}
                            className="block bg-white p-4 rounded-xl shadow-sm border border-slate-200 hover:shadow-md hover:border-indigo-300 transition-all"
                        >
                            <div className="flex justify-between items-start">
                                <div>
                                    <div className="flex items-center gap-2 mb-1">
                                        <span className={`text-xs font-bold px-2 py-0.5 rounded ${post.category === '業務改善' ? 'bg-blue-100 text-blue-700' :
                                                post.category === '職場環境' ? 'bg-green-100 text-green-700' :
                                                    post.category === 'コンプラ・相談' ? 'bg-red-100 text-red-700' :
                                                        'bg-indigo-50 text-indigo-700'
                                            }`}>
                                            {post.category}
                                        </span>
                                        <span className="text-xs text-slate-400 flex items-center gap-1">
                                            <Clock className="w-3 h-3" />
                                            {post.date}
                                        </span>
                                        {post.unreadCount > 0 && (
                                            <span className="flex items-center gap-1 bg-red-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full animate-pulse">
                                                新着メッセージ！
                                            </span>
                                        )}
                                    </div>
                                    <h3 className="font-bold text-slate-800">{post.subject}</h3>
                                </div>
                                <div className="relative">
                                    <MessageSquare className={`w-5 h-5 ${post.unreadCount > 0 ? 'text-red-500' : 'text-slate-300'}`} />
                                    {post.unreadCount > 0 && (
                                        <span className="absolute -top-1 -right-1 w-2 h-2 bg-red-500 rounded-full"></span>
                                    )}
                                </div>
                            </div>
                        </Link>
                    ))}
                </div>
            )}
        </div>
    );
};

export default History;

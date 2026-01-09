import React, { useState, useEffect, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { QRCodeCanvas } from 'qrcode.react';
import { Send, QrCode, User, Shield, CheckCheck } from 'lucide-react';
import BackButton from './BackButton';

const ChatInterface = () => {
    const { id } = useParams();
    const [post, setPost] = useState(null);
    const [messages, setMessages] = useState([]);
    const [input, setInput] = useState('');
    const [showQR, setShowQR] = useState(false);
    const messagesEndRef = useRef(null);
    const pollingRef = useRef(null);
    const isAdmin = !!localStorage.getItem('admin_token');

    const fetchMessages = async () => {
        try {
            const currentIsAdmin = !!localStorage.getItem('admin_token');
            const viewer = currentIsAdmin ? 'admin' : 'user';
            const res = await fetch(`/api/posts/${id}/messages?viewer=${viewer}`);
            if (res.ok) {
                const data = await res.json();

                if (data.post) {
                    setPost(data.post);
                }

                if (data.messages && Array.isArray(data.messages)) {
                    // Format messages for display
                    const formattedMessages = data.messages.map(msg => {
                        let dateStr = msg.created_at;
                        // Handle SQLite default TIMESTAMP format (UTC but missing Z)
                        if (!dateStr.endsWith('Z')) {
                            dateStr = dateStr.replace(' ', 'T') + 'Z';
                        }
                        return {
                            id: msg.id,
                            type: msg.sender_type,
                            content: msg.content,
                            time: new Date(dateStr).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                            read: !!msg.is_read
                        };
                    });
                    setMessages(formattedMessages);
                }
            }
        } catch (error) {
            console.error('Failed to fetch messages', error);
        }
    };

    // Initial fetch and polling
    useEffect(() => {
        fetchMessages();
        pollingRef.current = setInterval(fetchMessages, 3000);
        return () => clearInterval(pollingRef.current);
    }, [id]);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages.length]); // Only scroll when message count changes

    const handleSend = async (e) => {
        e.preventDefault();
        if (!input.trim()) return;

        try {
            const res = await fetch(`/api/posts/${id}/messages`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    sender_type: isAdmin ? 'admin' : 'user',
                    content: input
                })
            });

            if (res.ok) {
                setInput('');
                fetchMessages(); // Immediate refresh
            }
        } catch (error) {
            console.error('Failed to send message', error);
        }
    };

    const currentUrl = window.location.href;

    return (
        <div className="max-w-4xl mx-auto h-[calc(100vh-8rem)] flex flex-col bg-white rounded-xl shadow-xl overflow-hidden relative">

            {/* Header */}
            <div className="p-4 bg-indigo-50 border-b border-indigo-100 flex items-center justify-between shrink-0">
                <div className="flex items-center gap-3">
                    <BackButton className="!mb-0 !text-indigo-700 bg-white/50 px-2 py-1 rounded" />
                    <div>
                        <h2 className="font-bold text-indigo-900 flex items-center gap-2">
                            <Shield className="w-5 h-5 text-indigo-600" />
                            チャット
                        </h2>
                        <p className="text-xs text-slate-500">ID: {id}</p>
                    </div>
                </div>
                <button
                    onClick={() => setShowQR(!showQR)}
                    className="flex items-center gap-1 text-sm text-indigo-600 bg-white px-3 py-1.5 rounded-lg border border-indigo-200 hover:bg-indigo-50 transition-colors"
                >
                    <QrCode className="w-4 h-4" />
                    <span className="hidden sm:inline">スマホで見る</span>
                </button>
            </div>
            {/* Header End */}

            {/* QR Modal */}
            {showQR && (
                <div className="absolute inset-0 z-50 bg-black/50 flex items-center justify-center p-4" onClick={() => setShowQR(false)}>
                    <div className="bg-white p-6 rounded-xl shadow-2xl max-w-sm w-full text-center" onClick={e => e.stopPropagation()}>
                        <h3 className="font-bold text-lg mb-4">追跡用QRコード</h3>
                        <div className="flex justify-center mb-4">
                            <QRCodeCanvas value={currentUrl} size={200} />
                        </div>
                        <p className="text-sm text-slate-500 mb-4">
                            このQRコードを読み取ると、他の端末でもこのチャットの続きを確認できます。
                        </p>
                        <p className="text-xs text-slate-400 break-all bg-slate-100 p-2 rounded select-all">
                            {currentUrl}
                        </p>
                        <button
                            onClick={() => setShowQR(false)}
                            className="mt-4 w-full py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
                        >
                            閉じる
                        </button>
                    </div>
                </div>
            )}

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50">
                {messages.map((msg) => {
                    const isMyMessage = isAdmin ? msg.type === 'admin' : msg.type === 'user';
                    return (
                        <div key={msg.id} className={`flex ${isMyMessage ? 'justify-end' : 'justify-start'}`}>
                            <div className={`flex max-w-[80%] ${isMyMessage ? 'flex-row-reverse' : 'flex-row'} items-end gap-2`}>
                                {/* Avatar */}
                                <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${isMyMessage ? 'bg-indigo-100' : 'bg-slate-200'}`}>
                                    {isMyMessage
                                        ? (isAdmin ? <Shield className="w-5 h-5 text-indigo-600" /> : <User className="w-5 h-5 text-indigo-600" />)
                                        : (isAdmin ? <User className="w-5 h-5 text-slate-600" /> : <Shield className="w-5 h-5 text-slate-600" />)
                                    }
                                </div>

                                {/* Bubble */}
                                <div className={`relative px-4 py-3 rounded-2xl shadow-sm text-sm whitespace-pre-wrap ${isMyMessage
                                    ? 'bg-indigo-600 text-white rounded-br-none'
                                    : 'bg-white text-slate-800 rounded-bl-none border border-slate-200'
                                    }`}>
                                    {msg.content}
                                </div>

                                {/* Meta */}
                                <div className="text-[10px] text-slate-400 flex flex-col items-end gap-0.5 mb-1 min-w-[30px]">
                                    <span>{msg.time}</span>
                                    {isMyMessage && (
                                        <span className="flex items-center gap-0.5 text-indigo-600 font-medium">
                                            {msg.read ? '既読' : ''}
                                            {msg.read && <CheckCheck className="w-3 h-3" />}
                                        </span>
                                    )}
                                </div>
                            </div>
                        </div>
                    );
                })}
                <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <div className="p-4 bg-white border-t border-slate-200 shrink-0">
                <form onSubmit={handleSend} className="flex gap-2">
                    <input
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder="メッセージを入力..."
                        className="flex-1 px-4 py-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
                    />
                    <button
                        type="submit"
                        disabled={!input.trim()}
                        className="bg-indigo-600 text-white p-3 rounded-xl hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                        <Send className="w-5 h-5" />
                    </button>
                </form>
            </div>
        </div>
    );
};

export default ChatInterface;

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Send, Bell, Info } from 'lucide-react';
import BackButton from './BackButton';

const CATEGORIES = ["業務改善", "職場環境", "コンプラ・相談", "福利厚生", "その他"];

const SubmissionForm = () => {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        category: CATEGORIES[0],
        subject: '',
        content: '',
        enablePush: false
    });
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);

        try {
            const res = await fetch('/api/posts', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    category: formData.category,
                    subject: formData.subject,
                    content: formData.content
                })
            });

            if (!res.ok) throw new Error('Failed to submit');
            const data = await res.json();

            // Save to local history
            let history = [];
            try {
                const saved = localStorage.getItem('my_posts');
                history = saved ? JSON.parse(saved) : [];
            } catch (e) {
                console.error('Failed to parse history from localStorage', e);
                history = [];
            }

            history.push({
                id: data.id,
                category: formData.category,
                subject: formData.subject,
                date: new Date().toISOString()
            });
            localStorage.setItem('my_posts', JSON.stringify(history));

            // In a real app, we would request notification permission here if enablePush is true
            if (formData.enablePush && 'Notification' in window) {
                try {
                    await Notification.requestPermission();
                } catch (error) {
                    console.error('Notification permission failed', error);
                }
            }

            alert('送信しました。回答は「チャット履歴」から確認できます。');
            navigate('/');
        } catch (error) {
            console.error('Submission failed', error);
            setIsSubmitting(false);
            alert('送信に失敗しました。もう一度お試しください。');
        }
    };

    return (
        <div className="max-w-2xl mx-auto px-4">
            <BackButton className="mb-4" />
            <div className="bg-white rounded-xl shadow-lg overflow-hidden">
                <div className="bg-indigo-50 p-6 border-b border-indigo-100">
                    <h2 className="text-xl font-bold text-indigo-900 flex items-center gap-2">
                        <Info className="w-5 h-5 text-indigo-600" />
                        新規投稿
                    </h2>
                    <p className="text-sm text-indigo-700 mt-2">
                        投稿者の個人情報は一切保存されません。安心してご記入ください。
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-6">
                    {/* Category Selection */}
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">
                            カテゴリー <span className="text-red-500">*</span>
                        </label>
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                            {CATEGORIES.map((cat) => (
                                <button
                                    key={cat}
                                    type="button"
                                    onClick={() => setFormData({ ...formData, category: cat })}
                                    className={`px-3 py-2 text-sm rounded-lg border transition-all duration-200 ${formData.category === cat
                                        ? 'bg-indigo-600 text-white border-indigo-600 shadow-md transform scale-105'
                                        : 'bg-white text-slate-600 border-slate-200 hover:border-indigo-300 hover:bg-indigo-50'
                                        }`}
                                >
                                    {cat}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Subject */}
                    <div>
                        <label htmlFor="subject" className="block text-sm font-medium text-slate-700 mb-1">
                            件名 <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="text"
                            id="subject"
                            required
                            placeholder="例：短くて分かりやすいタイトル"
                            className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
                            value={formData.subject}
                            onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                        />
                    </div>

                    {/* Content */}
                    <div>
                        <label htmlFor="content" className="block text-sm font-medium text-slate-700 mb-1">
                            内容 <span className="text-red-500">*</span>
                        </label>
                        <textarea
                            id="content"
                            required
                            rows={6}
                            placeholder="具体的な内容をご記入ください..."
                            className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors resize-none"
                            value={formData.content}
                            onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                        />
                    </div>

                    {/* Push Notification Toggle */}
                    <div className="bg-slate-50 p-4 rounded-lg border border-slate-200 flex items-start gap-3">
                        <div className="flex-shrink-0 mt-1">
                            <Bell className={`w-5 h-5 ${formData.enablePush ? 'text-indigo-600' : 'text-slate-400'}`} />
                        </div>
                        <div className="flex-1">
                            <div className="flex items-center justify-between">
                                <label htmlFor="push-toggle" className="text-sm font-medium text-slate-900 cursor-pointer">
                                    返信通知を受け取る
                                </label>
                                <div className="relative inline-block w-10 mr-2 align-middle select-none transition duration-200 ease-in">
                                    <input
                                        type="checkbox"
                                        name="push-toggle"
                                        id="push-toggle"
                                        className="toggle-checkbox absolute block w-5 h-5 rounded-full bg-white border-4 appearance-none cursor-pointer border-slate-300 checked:right-0 checked:border-indigo-600 transition-all duration-300"
                                        style={formData.enablePush ? { right: 0, borderColor: '#4F46E5' } : { right: 'auto', left: 0 }}
                                        checked={formData.enablePush}
                                        onChange={(e) => setFormData({ ...formData, enablePush: e.target.checked })}
                                    />
                                    <label htmlFor="push-toggle" className={`toggle-label block overflow-hidden h-5 rounded-full cursor-pointer ${formData.enablePush ? 'bg-indigo-600' : 'bg-slate-300'}`}></label>
                                </div>
                            </div>
                            <p className="text-xs text-slate-500 mt-1">
                                管理者からの返信があった際に、このブラウザに通知を送ります。メールアドレスは不要です。
                            </p>
                        </div>
                    </div>

                    {/* Submit Button */}
                    <button
                        type="submit"
                        disabled={isSubmitting}
                        className={`w-full py-3 px-6 rounded-xl text-white font-bold text-lg shadow-lg flex items-center justify-center gap-2 transition-all duration-200 ${isSubmitting
                            ? 'bg-slate-400 cursor-not-allowed'
                            : 'bg-indigo-600 hover:bg-indigo-700 hover:shadow-xl active:transform active:scale-95'
                            }`}
                    >
                        {isSubmitting ? (
                            <span>送信中...</span>
                        ) : (
                            <>
                                <Send className="w-5 h-5" />
                                匿名で送信する
                            </>
                        )}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default SubmissionForm;

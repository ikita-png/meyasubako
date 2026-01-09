import React from 'react';
import { Link } from 'react-router-dom';
import { ClipboardPen, MessageCircle, Lock } from 'lucide-react';

const Home = () => {
    return (
        <div className="flex flex-col items-center justify-center min-h-[calc(100vh-10rem)] p-4 space-y-8">
            <div className="text-center space-y-4">
                <h1 className="text-4xl font-bold text-slate-800">社内目安箱</h1>
                <p className="text-slate-500 text-lg max-w-md mx-auto">
                    皆様の声を匿名で安全にお届けします。<br />
                    より良い職場環境作りにご協力ください。
                </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full max-w-2xl">
                <Link
                    to="/submit"
                    className="group bg-white p-8 rounded-2xl shadow-md border-2 border-transparent hover:border-indigo-500 hover:shadow-xl transition-all duration-300 flex flex-col items-center text-center space-y-4"
                >
                    <div className="w-16 h-16 bg-indigo-100 rounded-full flex items-center justify-center group-hover:bg-indigo-600 transition-colors duration-300">
                        <ClipboardPen className="w-8 h-8 text-indigo-600 group-hover:text-white transition-colors duration-300" />
                    </div>
                    <div>
                        <h2 className="text-xl font-bold text-slate-800 mb-2">匿名アンケート回答</h2>
                        <p className="text-slate-500 text-sm">
                            新しいご意見・ご要望を<br />投稿します
                        </p>
                    </div>
                </Link>

                <Link
                    to="/history"
                    className="group bg-white p-8 rounded-2xl shadow-md border-2 border-transparent hover:border-green-500 hover:shadow-xl transition-all duration-300 flex flex-col items-center text-center space-y-4"
                >
                    <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center group-hover:bg-green-600 transition-colors duration-300">
                        <MessageCircle className="w-8 h-8 text-green-600 group-hover:text-white transition-colors duration-300" />
                    </div>
                    <div>
                        <h2 className="text-xl font-bold text-slate-800 mb-2">チャット履歴</h2>
                        <p className="text-slate-500 text-sm">
                            これまでの自分の投稿と<br />返信を確認します
                        </p>
                    </div>
                </Link>
            </div>

            <div className="mt-12">
                <Link to="/admin" className="text-slate-400 hover:text-indigo-600 text-sm flex items-center gap-1 transition-colors">
                    <Lock className="w-3 h-3" />
                    管理者はこちら
                </Link>
            </div>
        </div>
    );
};

export default Home;

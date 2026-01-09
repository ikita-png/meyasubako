import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

const BackButton = ({ className = "mb-4" }) => {
    const navigate = useNavigate();
    return (
        <button
            onClick={() => navigate('/')}
            className={`flex items-center gap-2 text-slate-500 hover:text-slate-800 transition-colors font-medium ${className}`}
        >
            <ArrowLeft className="w-4 h-4" />
            ホームに戻る
        </button>
    );
};

export default BackButton;

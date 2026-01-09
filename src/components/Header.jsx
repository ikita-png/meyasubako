import React from 'react';
import { Link } from 'react-router-dom';

const Header = () => {
    return (
        <header className="bg-indigo-600 shadow-md">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
                <div className="flex items-center">
                    <Link to="/" className="text-white font-bold text-xl tracking-wide flex items-center gap-2">
                        <span>🗳️</span>
                        <span>社内目安箱</span>
                    </Link>
                </div>
                <div className="flex items-center space-x-4">
                    <Link to="/admin" className="text-indigo-100 hover:text-white text-sm font-medium">
                        管理者
                    </Link>
                </div>
            </div>
        </header>
    );
};

export default Header;

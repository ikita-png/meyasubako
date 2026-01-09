import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Header from './components/Header';
import SubmissionForm from './components/SubmissionForm';
import ChatInterface from './components/ChatInterface';
import AdminDashboard from './components/AdminDashboard';
import Login from './components/Login';

import Home from './components/Home';
import History from './components/History';
import BackButton from './components/BackButton';

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-slate-50 text-slate-800 font-sans flex flex-col">
        <Header />
        <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8 w-full flex-grow">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/submit" element={<SubmissionForm />} />
            <Route path="/history" element={<History />} />
            <Route path="/login" element={<Login />} />
            <Route path="/chat/:id" element={<ChatInterface />} />
            <Route path="/admin" element={<AdminDashboard />} />
          </Routes>
        </main>
        <footer className="bg-slate-100 py-4 mt-auto">
          <div className="max-w-7xl mx-auto px-4 text-center text-slate-400 text-sm">
            &copy; 2024 社内目安箱
          </div>
        </footer>
      </div>
    </Router>
  );
}

export default App;

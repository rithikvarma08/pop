
import React, { useState } from 'react';
import Header from './components/Header';
import CodeReviewer from './components/CodeReviewer';
import PlagiarismChecker from './components/PlagiarismChecker';
import Dashboard from './components/Dashboard';

type View = 'reviewer' | 'plagiarism' | 'dashboard';

const App: React.FC = () => {
    const [activeView, setActiveView] = useState<View>('reviewer');

    const renderView = () => {
        switch (activeView) {
            case 'reviewer':
                return <CodeReviewer />;
            case 'plagiarism':
                return <PlagiarismChecker />;
            case 'dashboard':
                return <Dashboard />;
            default:
                return <CodeReviewer />;
        }
    };

    return (
        <div className="min-h-screen bg-gray-900 text-gray-100 flex flex-col">
            <Header activeView={activeView} setActiveView={setActiveView} />
            <main className="flex-grow p-4 sm:p-6 lg:p-8">
                {renderView()}
            </main>
        </div>
    );
};

export default App;

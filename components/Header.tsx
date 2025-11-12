
import React from 'react';
import { CodeIcon, DocumentSearchIcon, ChartBarIcon } from './icons';

type View = 'reviewer' | 'plagiarism' | 'dashboard';

interface HeaderProps {
    activeView: View;
    setActiveView: (view: View) => void;
}

const NavButton: React.FC<{
    isActive: boolean;
    onClick: () => void;
    children: React.ReactNode;
}> = ({ isActive, onClick, children }) => {
    return (
        <button
            onClick={onClick}
            className={`flex items-center space-x-2 px-3 py-2 text-sm font-medium rounded-md transition-colors duration-200 ${
                isActive
                    ? 'bg-blue-600 text-white'
                    : 'text-gray-300 hover:bg-gray-700 hover:text-white'
            }`}
        >
            {children}
        </button>
    );
};


const Header: React.FC<HeaderProps> = ({ activeView, setActiveView }) => {
    return (
        <header className="bg-gray-800 shadow-md sticky top-0 z-10">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-16">
                    <div className="flex items-center">
                        <div className="flex-shrink-0 text-white font-bold text-xl">
                           AI Code Reviewer
                        </div>
                    </div>
                    <nav className="hidden md:flex items-center space-x-2">
                        <NavButton isActive={activeView === 'reviewer'} onClick={() => setActiveView('reviewer')}>
                             <CodeIcon />
                             <span>Code Reviewer</span>
                        </NavButton>
                         <NavButton isActive={activeView === 'plagiarism'} onClick={() => setActiveView('plagiarism')}>
                           <DocumentSearchIcon />
                           <span>Plagiarism Check</span>
                        </NavButton>
                        <NavButton isActive={activeView === 'dashboard'} onClick={() => setActiveView('dashboard')}>
                            <ChartBarIcon />
                            <span>Dashboard</span>
                        </NavButton>
                    </nav>
                </div>
            </div>
             {/* Mobile Nav */}
            <nav className="md:hidden bg-gray-700 p-2 flex justify-around">
                <NavButton isActive={activeView === 'reviewer'} onClick={() => setActiveView('reviewer')}>
                     <CodeIcon />
                </NavButton>
                 <NavButton isActive={activeView === 'plagiarism'} onClick={() => setActiveView('plagiarism')}>
                   <DocumentSearchIcon />
                </NavButton>
                <NavButton isActive={activeView === 'dashboard'} onClick={() => setActiveView('dashboard')}>
                    <ChartBarIcon />
                </NavButton>
            </nav>
        </header>
    );
};

export default Header;

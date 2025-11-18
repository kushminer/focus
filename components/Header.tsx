import React from 'react';
import { Page } from '../types';
import { ChartPieIcon, ViewGridIcon, TrashBinIcon, ClipboardListIcon } from './icons';

interface HeaderProps {
    currentPage: Page;
    setCurrentPage: (page: Page) => void;
}

export const Header: React.FC<HeaderProps> = ({ currentPage, setCurrentPage }) => {
    const navItemClasses = "flex items-center gap-2 px-3 py-2 rounded-md transition-all duration-200";
    const activeClasses = "bg-indigo-600 text-white shadow-md";
    const inactiveClasses = "text-gray-400 hover:bg-gray-700 hover:text-white";

    return (
        <header className="bg-gray-900/95 backdrop-blur-md sticky top-0 z-50 p-4 border-b border-gray-700/50 shadow-lg">
            <div className="max-w-7xl mx-auto flex justify-between items-center">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg flex items-center justify-center font-bold text-white shadow-lg">
                        F
                    </div>
                    <div>
                        <h1 className="text-xl md:text-2xl font-bold text-white tracking-tight">Focus Dashboard</h1>
                        <p className="text-xs text-gray-400 hidden md:block">Organize your priorities</p>
                    </div>
                </div>
                <nav className="flex items-center gap-1 p-1.5 bg-gray-800/50 backdrop-blur-sm rounded-lg" role="navigation" aria-label="Main navigation">
                    <button
                        onClick={() => setCurrentPage('dashboard')}
                        className={`${navItemClasses} ${currentPage === 'dashboard' ? activeClasses : inactiveClasses}`}
                        aria-label="Dashboard"
                        aria-current={currentPage === 'dashboard' ? 'page' : undefined}
                    >
                        <ViewGridIcon className="w-5 h-5" />
                        <span className="hidden sm:inline font-medium">Dashboard</span>
                    </button>
                    <button
                        onClick={() => setCurrentPage('priorities')}
                        className={`${navItemClasses} ${currentPage === 'priorities' ? activeClasses : inactiveClasses}`}
                        aria-label="Priorities"
                        aria-current={currentPage === 'priorities' ? 'page' : undefined}
                    >
                        <ClipboardListIcon className="w-5 h-5" />
                        <span className="hidden sm:inline font-medium">Priorities</span>
                    </button>
                    <button
                        onClick={() => setCurrentPage('summary')}
                        className={`${navItemClasses} ${currentPage === 'summary' ? activeClasses : inactiveClasses}`}
                        aria-label="Summary"
                        aria-current={currentPage === 'summary' ? 'page' : undefined}
                    >
                        <ChartPieIcon className="w-5 h-5" />
                        <span className="hidden sm:inline font-medium">Summary</span>
                    </button>
                    <button
                        onClick={() => setCurrentPage('deleted')}
                        className={`${navItemClasses} ${currentPage === 'deleted' ? activeClasses : inactiveClasses}`}
                        aria-label="Deleted items"
                        aria-current={currentPage === 'deleted' ? 'page' : undefined}
                    >
                        <TrashBinIcon className="w-5 h-5" />
                        <span className="hidden sm:inline font-medium">Bin</span>
                    </button>
                </nav>
            </div>
        </header>
    );
};
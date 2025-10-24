import React from 'react';
import { Page } from '../types';
import { ChartPieIcon, ViewGridIcon, TrashBinIcon, ClipboardListIcon } from './icons';

interface HeaderProps {
    currentPage: Page;
    setCurrentPage: (page: Page) => void;
}

export const Header: React.FC<HeaderProps> = ({ currentPage, setCurrentPage }) => {
    const navItemClasses = "flex items-center gap-2 px-4 py-2 rounded-md transition-colors duration-200";
    const activeClasses = "bg-gray-700 text-white";
    const inactiveClasses = "text-gray-400 hover:bg-gray-800 hover:text-white";

    return (
        <header className="bg-gray-900/80 backdrop-blur-sm sticky top-0 z-10 p-4 border-b border-gray-700 flex justify-between items-center">
            <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-indigo-600 rounded-full flex items-center justify-center font-bold text-white">
                    F
                </div>
                <h1 className="text-xl md:text-2xl font-bold text-white">Focus Dashboard</h1>
            </div>
            <nav className="flex items-center gap-2 p-1 bg-gray-800 rounded-lg">
                <button
                    onClick={() => setCurrentPage('dashboard')}
                    className={`${navItemClasses} ${currentPage === 'dashboard' ? activeClasses : inactiveClasses}`}
                >
                    <ViewGridIcon className="w-5 h-5" />
                    <span className="hidden sm:inline">Dashboard</span>
                </button>
                <button
                    onClick={() => setCurrentPage('priorities')}
                    className={`${navItemClasses} ${currentPage === 'priorities' ? activeClasses : inactiveClasses}`}
                >
                    <ClipboardListIcon className="w-5 h-5" />
                    <span className="hidden sm:inline">Priorities</span>
                </button>
                <button
                    onClick={() => setCurrentPage('summary')}
                    className={`${navItemClasses} ${currentPage === 'summary' ? activeClasses : inactiveClasses}`}
                >
                    <ChartPieIcon className="w-5 h-5" />
                    <span className="hidden sm:inline">Summary</span>
                </button>
                <button
                    onClick={() => setCurrentPage('deleted')}
                    className={`${navItemClasses} ${currentPage === 'deleted' ? activeClasses : inactiveClasses}`}
                >
                    <TrashBinIcon className="w-5 h-5" />
                    <span className="hidden sm:inline">Bin</span>
                </button>
            </nav>
        </header>
    );
};
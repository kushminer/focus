import React from 'react';
import { DeletedFocusCardData } from '../types';
import { RestoreIcon, TrashIcon } from './icons';

interface DeletedBinPageProps {
    deletedCards: DeletedFocusCardData[];
    deletionPeriod: number;
    onSetDeletionPeriod: (days: number) => void;
    onRestoreCard: (cardId: string) => void;
    onPermanentlyDeleteCard: (cardId: string) => void;
}

const DeletedBinPage: React.FC<DeletedBinPageProps> = ({
    deletedCards,
    deletionPeriod,
    onSetDeletionPeriod,
    onRestoreCard,
    onPermanentlyDeleteCard
}) => {

    const sortedCards = [...deletedCards].sort((a, b) => b.deletedAt - a.deletedAt);

    const getTimeRemaining = (deletedAt: number) => {
        const msPerDay = 24 * 60 * 60 * 1000;
        const expirationTime = deletedAt + (deletionPeriod * msPerDay);
        const remainingMs = expirationTime - Date.now();
        if (remainingMs <= 0) return 'Purged on next load';
        const remainingDays = Math.ceil(remainingMs / msPerDay);
        return `${remainingDays} day${remainingDays > 1 ? 's' : ''} left`;
    };

    return (
        <div className="max-w-4xl mx-auto flex flex-col gap-8">
            <div>
                <h2 className="text-3xl font-bold text-white mb-2">Deleted Bin</h2>
                <p className="text-gray-400">Items in the bin will be permanently deleted after a set period. You can restore them or delete them permanently yourself.</p>
            </div>

            <div className="bg-gray-800 border border-gray-700 rounded-xl p-6 flex flex-col sm:flex-row justify-between items-center gap-4">
                <h3 className="text-lg font-semibold text-gray-200">Settings</h3>
                <div className="flex items-center gap-3">
                    <label htmlFor="deletion-period" className="text-gray-400">Purge items after:</label>
                    <select
                        id="deletion-period"
                        value={deletionPeriod}
                        onChange={(e) => onSetDeletionPeriod(parseInt(e.target.value, 10))}
                        className="bg-gray-700 border-gray-600 rounded-md py-2 px-3 text-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                    >
                        <option value="7">7 days</option>
                        <option value="30">30 days</option>
                        <option value="90">90 days</option>
                        <option value="365">1 year</option>
                    </select>
                </div>
            </div>

            <div className="bg-gray-800 border border-gray-700 rounded-xl p-6">
                <h3 className="text-xl font-bold mb-4">Deleted Items ({sortedCards.length})</h3>
                {sortedCards.length > 0 ? (
                    <ul className="space-y-4">
                        {sortedCards.map(card => (
                            <li key={card.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 bg-gray-700/50 rounded-lg transition-all hover:bg-gray-700">
                                <div className="flex-grow">
                                    <p className={`font-bold text-white truncate ${card.color} inline-block px-2 py-1 rounded-md mb-1`}>{card.title}</p>
                                    <p className="text-sm text-gray-400">
                                        Deleted on: {new Date(card.deletedAt).toLocaleDateString()}
                                    </p>
                                    <p className="text-xs text-yellow-400 font-semibold mt-1">
                                        {getTimeRemaining(card.deletedAt)}
                                    </p>
                                </div>
                                <div className="flex-shrink-0 flex items-center gap-2">
                                    <button 
                                        onClick={() => onRestoreCard(card.id)}
                                        className="flex items-center gap-2 bg-green-600 hover:bg-green-500 text-white font-semibold px-3 py-2 rounded-lg transition-colors duration-200"
                                    >
                                        <RestoreIcon className="w-5 h-5" />
                                        <span>Restore</span>
                                    </button>
                                    <button 
                                        onClick={() => onPermanentlyDeleteCard(card.id)}
                                        className="flex items-center gap-2 bg-red-700 hover:bg-red-600 text-white font-semibold px-3 py-2 rounded-lg transition-colors duration-200"
                                    >
                                        <TrashIcon className="w-5 h-5" />
                                        <span>Delete Forever</span>
                                    </button>
                                </div>
                            </li>
                        ))}
                    </ul>
                ) : (
                    <p className="text-center text-gray-500 py-8">The bin is empty.</p>
                )}
            </div>
        </div>
    );
};

export default DeletedBinPage;

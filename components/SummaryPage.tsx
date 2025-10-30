
import React, { useState, useMemo } from 'react';
import { FocusCardData, SubTask } from '../types';
import { getSummary } from '../services/geminiService';
import { SparklesIcon } from './icons';

interface SummaryPageProps {
  cards: FocusCardData[];
  onUpdateSubTask: (cardId: string, taskId: string, field: keyof SubTask, value: string | number | boolean) => void;
}

interface TopTask extends SubTask {
  parentFocus: string;
  parentColor: string;
  parentId: string;
}

const SummaryPage: React.FC<SummaryPageProps> = ({ cards, onUpdateSubTask }) => {
  const [aiSummary, setAiSummary] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const topTasks = useMemo<TopTask[]>(() => {
    return cards
      .map(card => {
        const firstUncompletedTask = card.subTasks.find(t => !t.completed);
        if (firstUncompletedTask) {
          return {
            ...firstUncompletedTask,
            parentFocus: card.title,
            parentColor: card.color,
            parentId: card.id,
          };
        }
        return null;
      })
      .filter((task): task is TopTask => task !== null)
      .sort((a, b) => a.timeToExecute - b.timeToExecute);
  }, [cards]);

  const handleGetAiSummary = async () => {
    setIsLoading(true);
    setError(null);
    setAiSummary('');
    try {
      const summary = await getSummary(topTasks);
      setAiSummary(summary);
    } catch (err) {
      setError('Failed to get AI summary. Please check your API key and try again.');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto flex flex-col gap-8">
      <div>
        <h2 className="text-3xl font-bold text-white mb-2">Top Priority Summary</h2>
        <p className="text-gray-400">Here are the current top-priority tasks from each focus area, sorted by the estimated time to complete.</p>
      </div>
      
      <div className="bg-gray-800 border border-gray-700 rounded-xl p-6">
        <ul className="space-y-4">
          {topTasks.map(task => (
            <li key={task.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 bg-gray-700/50 rounded-lg">
              <div className="flex items-center gap-3 flex-1">
                <input
                    type="checkbox"
                    checked={task.completed}
                    onChange={() => onUpdateSubTask(task.parentId, task.id, 'completed', !task.completed)}
                    className="w-5 h-5 bg-gray-600 border-gray-500 text-indigo-500 rounded focus:ring-indigo-600 cursor-pointer flex-shrink-0"
                />
                <div>
                  <span className={`text-xs font-semibold px-2 py-1 rounded-full text-white ${task.parentColor}`}>
                    {task.parentFocus}
                  </span>
                  <p className="text-lg font-medium text-gray-100 mt-2">{task.description}</p>
                </div>
              </div>
              <div className="flex-shrink-0 bg-gray-800 px-3 py-1.5 rounded-md text-center">
                <p className="text-sm font-semibold text-gray-300">Est. Time</p>
                <p className="text-xl font-bold text-white">{task.timeToExecute}h</p>
              </div>
            </li>
          ))}
          {topTasks.length === 0 && (
            <p className="text-center text-gray-500 py-8">All top priorities are completed. Add new ones or enjoy the peace!</p>
          )}
        </ul>
      </div>

      <div className="bg-gray-800 border border-gray-700 rounded-xl p-6">
        <h3 className="text-2xl font-bold mb-4">AI-Powered Insights</h3>
        <button 
          onClick={handleGetAiSummary}
          disabled={isLoading}
          className="flex items-center gap-2 bg-indigo-600 text-white font-semibold px-5 py-3 rounded-lg hover:bg-indigo-500 transition-colors duration-200 disabled:bg-indigo-800 disabled:cursor-not-allowed"
        >
          {isLoading ? (
            <>
              <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Analyzing...
            </>
          ) : (
             <>
                <SparklesIcon className="w-5 h-5" />
                Generate Strategic Plan
             </>
          )}
        </button>

        {error && <p className="mt-4 text-red-400 bg-red-900/50 p-3 rounded-md">{error}</p>}
        
        {aiSummary && (
          <div className="mt-6 prose prose-invert prose-p:text-gray-300 prose-headings:text-white prose-strong:text-white max-w-none">
             <pre className="text-sm whitespace-pre-wrap font-sans bg-gray-900/50 p-4 rounded-md">{aiSummary}</pre>
          </div>
        )}
      </div>
    </div>
  );
};

export default SummaryPage;
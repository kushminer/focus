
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
    <div className="max-w-4xl mx-auto flex flex-col gap-8 animate-fade-in">
      <div>
        <h2 className="text-3xl font-bold text-white mb-2 tracking-tight">Top Priority Summary</h2>
        <p className="text-sm text-gray-400">Current top-priority tasks from each focus area, sorted by estimated time to complete.</p>
      </div>

      <div className="bg-gray-800 border border-gray-700 rounded-xl p-6 shadow-lg">
        <ul className="space-y-3" role="list">
          {topTasks.map(task => (
            <li key={task.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 bg-gray-700/50 hover:bg-gray-700/70 rounded-lg transition-colors duration-200">
              <div className="flex items-start gap-3 flex-1">
                <input
                    type="checkbox"
                    checked={task.completed}
                    onChange={() => onUpdateSubTask(task.parentId, task.id, 'completed', !task.completed)}
                    className="w-5 h-5 mt-1 bg-gray-600 border-gray-500 text-indigo-500 rounded focus:ring-2 focus:ring-indigo-600 focus:ring-offset-2 focus:ring-offset-gray-700 cursor-pointer flex-shrink-0"
                    aria-label={`Mark "${task.description}" as complete`}
                />
                <div className="flex-1 min-w-0">
                  <span className={`inline-block text-xs font-semibold px-2.5 py-1 rounded-full text-white ${task.parentColor} mb-2`}>
                    {task.parentFocus}
                  </span>
                  <p className="text-base font-medium text-gray-100 break-words">{task.description}</p>
                </div>
              </div>
              <div className="flex-shrink-0 bg-gray-800 px-4 py-2 rounded-lg text-center border border-gray-700/50">
                <p className="text-xs font-medium text-gray-400 mb-1">Est. Time</p>
                <p className="text-2xl font-bold text-indigo-400">{task.timeToExecute}h</p>
              </div>
            </li>
          ))}
          {topTasks.length === 0 && (
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-gray-700/50 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <p className="text-gray-400">All top priorities are completed. Great work!</p>
            </div>
          )}
        </ul>
      </div>

      <div className="bg-gray-800 border border-gray-700 rounded-xl p-6 shadow-lg">
        <div className="flex items-center gap-2 mb-4">
          <SparklesIcon className="w-6 h-6 text-purple-400" />
          <h3 className="text-2xl font-bold text-white">AI-Powered Insights</h3>
        </div>
        <p className="text-sm text-gray-400 mb-4">Get personalized recommendations and strategic advice based on your priorities.</p>
        <button
          onClick={handleGetAiSummary}
          disabled={isLoading || topTasks.length === 0}
          className="flex items-center gap-2 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-medium px-6 py-3 rounded-lg hover:from-indigo-500 hover:to-purple-500 transition-all duration-200 shadow-md hover:shadow-lg disabled:from-gray-700 disabled:to-gray-700 disabled:cursor-not-allowed hover:scale-[1.02]"
          aria-label="Generate AI strategic plan"
        >
          {isLoading ? (
            <>
              <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Analyzing your priorities...
            </>
          ) : (
             <>
                <SparklesIcon className="w-5 h-5" />
                Generate Strategic Plan
             </>
          )}
        </button>

        {error && (
          <div className="mt-4 p-4 bg-red-900/30 border border-red-600/50 rounded-lg text-red-400 text-sm animate-fade-in" role="alert">
            <strong className="font-semibold">Error:</strong> {error}
          </div>
        )}

        {aiSummary && (
          <div className="mt-6 bg-gray-900/50 border border-gray-700 rounded-lg p-6 animate-fade-in">
            <h4 className="text-lg font-semibold text-white mb-3 flex items-center gap-2">
              <svg className="w-5 h-5 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Strategic Recommendations
            </h4>
            <div className="text-sm text-gray-300 whitespace-pre-wrap leading-relaxed">{aiSummary}</div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SummaryPage;
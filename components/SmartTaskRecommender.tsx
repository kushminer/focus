import React, { useState } from 'react';
import { getTaskRecommendations, RecommendedTask, TaskRecommendationResult } from '../services/geminiService';
import { FocusCardData } from '../types';
import { SparklesIcon, ClockIcon } from './icons';

interface SmartTaskRecommenderProps {
  focusAreas: FocusCardData[];
  onTaskSelected?: (focusArea: string, taskId: string) => void;
}

export const SmartTaskRecommender: React.FC<SmartTaskRecommenderProps> = ({
  focusAreas,
  onTaskSelected,
}) => {
  const [query, setQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [recommendations, setRecommendations] = useState<TaskRecommendationResult | null>(null);
  const [isExpanded, setIsExpanded] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    setIsLoading(true);
    setError(null);
    setRecommendations(null);

    try {
      const result = await getTaskRecommendations(query, focusAreas);
      setRecommendations(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to get recommendations');
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    setIsExpanded(false);
    setQuery('');
    setRecommendations(null);
    setError(null);
  };

  const getColorClass = (focusArea: string): string => {
    const area = focusAreas.find(a => a.title === focusArea);
    return area?.color || 'bg-blue-500';
  };

  return (
    <div className="mb-6">
      {!isExpanded ? (
        <button
          onClick={() => setIsExpanded(true)}
          className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg hover:from-indigo-700 hover:to-purple-700 transition-all shadow-lg"
        >
          <SparklesIcon className="w-5 h-5" />
          <span className="font-medium">What Can I Crush Right Now?</span>
        </button>
      ) : (
        <div className="bg-gray-800 rounded-lg p-5 shadow-xl border border-gray-700">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2 text-indigo-400">
              <SparklesIcon className="w-6 h-6" />
              <h3 className="font-bold text-lg">Smart Task Recommender</h3>
            </div>
            <button
              onClick={handleClose}
              className="text-gray-400 hover:text-white text-xl font-bold"
            >
              ✕
            </button>
          </div>

          <form onSubmit={handleSubmit} className="mb-4">
            <div className="mb-3">
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="e.g., 'I have 45 minutes right now. What can I crush?' or 'I don't have my computer, what can I do?'"
                className="w-full px-4 py-3 bg-gray-900 text-white rounded-lg border border-gray-600 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500 outline-none"
                disabled={isLoading}
              />
            </div>

            <div className="flex items-center justify-between">
              <p className="text-xs text-gray-400">
                Tell me your constraints and I'll find the perfect tasks
              </p>
              <button
                type="submit"
                disabled={isLoading || !query.trim()}
                className="px-5 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:bg-gray-600 disabled:cursor-not-allowed transition-colors font-medium"
              >
                {isLoading ? (
                  <span className="flex items-center gap-2">
                    <span className="animate-spin">⏳</span>
                    Analyzing...
                  </span>
                ) : (
                  'Get Recommendations'
                )}
              </button>
            </div>
          </form>

          {error && (
            <div className="mt-4 p-3 bg-red-900/30 border border-red-500 rounded-lg text-red-300 text-sm">
              {error}
            </div>
          )}

          {recommendations && (
            <div className="mt-4 space-y-4">
              {/* Summary */}
              <div className="bg-gradient-to-r from-indigo-900/40 to-purple-900/40 rounded-lg p-4 border border-indigo-500/30">
                <h4 className="font-bold text-indigo-300 mb-2">{recommendations.summary}</h4>
                <p className="text-gray-300 text-sm leading-relaxed">{recommendations.reasoning}</p>
              </div>

              {/* Recommended Tasks */}
              {recommendations.recommendations.length > 0 ? (
                <div className="space-y-3">
                  <h4 className="font-semibold text-gray-200 flex items-center gap-2">
                    <span>🎯</span>
                    Recommended Tasks:
                  </h4>
                  {recommendations.recommendations.map((task, index) => (
                    <div
                      key={task.taskId}
                      className="bg-gray-900 rounded-lg p-4 border border-gray-700 hover:border-indigo-500 transition-colors"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <span className={`px-2 py-1 ${getColorClass(task.focusArea)} rounded text-xs font-semibold`}>
                              {task.focusArea}
                            </span>
                            <span className="flex items-center gap-1 text-xs text-gray-400">
                              <ClockIcon className="w-3 h-3" />
                              {task.timeToExecute}h
                            </span>
                            {task.dueDate && (
                              <span className="text-xs text-orange-400">
                                📅 {task.dueDate}
                              </span>
                            )}
                          </div>
                          <h5 className="font-semibold text-white mb-1">
                            {index + 1}. {task.taskDescription}
                          </h5>
                          <p className="text-sm text-gray-400 italic">
                            💡 {task.reason}
                          </p>
                        </div>
                        {onTaskSelected && (
                          <button
                            onClick={() => onTaskSelected(task.focusArea, task.taskId)}
                            className="px-3 py-1 bg-indigo-600 hover:bg-indigo-700 text-white text-sm rounded transition-colors whitespace-nowrap"
                          >
                            Focus
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-6 text-gray-400">
                  <span className="text-4xl">🎉</span>
                  <p className="mt-2">All caught up!</p>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

import React, { useState } from 'react';
import { extractTodosFromText, ExtractedTodo } from '../services/geminiService';
import { FocusCardData } from '../types';
import { SparklesIcon } from './icons';

interface NaturalLanguageTodoInputProps {
  existingFocusAreas: FocusCardData[];
  onTodosExtracted: (todos: ExtractedTodo[]) => void;
}

export const NaturalLanguageTodoInput: React.FC<NaturalLanguageTodoInputProps> = ({
  existingFocusAreas,
  onTodosExtracted,
}) => {
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isExpanded, setIsExpanded] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    setIsLoading(true);
    setError(null);

    try {
      const result = await extractTodosFromText(inputText, existingFocusAreas);
      onTodosExtracted(result.todos);
      setInputText('');
      setIsExpanded(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to extract todos');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="mb-6">
      {!isExpanded ? (
        <button
          onClick={() => setIsExpanded(true)}
          className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg hover:from-purple-700 hover:to-blue-700 transition-all duration-200 shadow-lg hover:shadow-xl hover:scale-[1.01]"
          aria-label="Add tasks using AI"
        >
          <SparklesIcon className="w-5 h-5" />
          <span className="font-medium">Add Todos with AI</span>
        </button>
      ) : (
        <div className="bg-gray-800 rounded-lg p-4 shadow-lg border border-gray-700 animate-fade-in">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2 text-purple-400">
              <SparklesIcon className="w-5 h-5" />
              <h3 className="font-semibold">Add Todos in Natural Language</h3>
            </div>
            <button
              onClick={() => {
                setIsExpanded(false);
                setInputText('');
                setError(null);
              }}
              className="text-gray-400 hover:text-white transition-colors duration-200 p-1 rounded hover:bg-gray-700"
              aria-label="Close AI todo input"
            >
              ✕
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            <textarea
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Example: I need to finish the project report by Friday, fix the login bug, and research React testing tools. Each should take about 2-3 hours."
              className="w-full px-3 py-2 bg-gray-900 text-white rounded border border-gray-600 focus:border-purple-500 focus:ring-2 focus:ring-purple-500 outline-none resize-none transition-all duration-200"
              rows={4}
              disabled={isLoading}
              aria-label="Enter tasks in natural language"
              autoFocus
            />

            {error && (
              <div className="mt-2 p-3 bg-red-900/30 border border-red-600/50 rounded-md text-red-400 text-sm animate-fade-in" role="alert">
                <strong className="font-semibold">Error:</strong> {error}
              </div>
            )}

            <div className="mt-3 flex items-center justify-between">
              <p className="text-xs text-gray-400">
                AI will extract tasks and assign them to the right focus areas
              </p>
              <button
                type="submit"
                disabled={isLoading || !inputText.trim()}
                className="px-4 py-2 bg-purple-600 text-white rounded hover:bg-purple-700 disabled:bg-gray-600 disabled:cursor-not-allowed transition-all duration-200 hover:shadow-md"
                aria-busy={isLoading}
              >
                {isLoading ? (
                  <span className="flex items-center gap-2">
                    <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Processing...
                  </span>
                ) : (
                  'Extract Todos'
                )}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

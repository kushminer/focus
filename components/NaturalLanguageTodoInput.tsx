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
          className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg hover:from-purple-700 hover:to-blue-700 transition-all shadow-lg"
        >
          <SparklesIcon />
          <span className="font-medium">Add Todos with AI</span>
        </button>
      ) : (
        <div className="bg-gray-800 rounded-lg p-4 shadow-lg border border-gray-700">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2 text-purple-400">
              <SparklesIcon />
              <h3 className="font-semibold">Add Todos in Natural Language</h3>
            </div>
            <button
              onClick={() => {
                setIsExpanded(false);
                setInputText('');
                setError(null);
              }}
              className="text-gray-400 hover:text-white"
            >
              ✕
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            <textarea
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Example: I need to finish the project report by Friday, fix the login bug, and research React testing tools. Each should take about 2-3 hours."
              className="w-full px-3 py-2 bg-gray-900 text-white rounded border border-gray-600 focus:border-purple-500 focus:ring-1 focus:ring-purple-500 outline-none resize-none"
              rows={4}
              disabled={isLoading}
            />

            {error && (
              <div className="mt-2 text-red-400 text-sm">
                {error}
              </div>
            )}

            <div className="mt-3 flex items-center justify-between">
              <p className="text-xs text-gray-400">
                AI will extract tasks and assign them to the right focus areas
              </p>
              <button
                type="submit"
                disabled={isLoading || !inputText.trim()}
                className="px-4 py-2 bg-purple-600 text-white rounded hover:bg-purple-700 disabled:bg-gray-600 disabled:cursor-not-allowed transition-colors"
              >
                {isLoading ? (
                  <span className="flex items-center gap-2">
                    <span className="animate-spin">⏳</span>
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

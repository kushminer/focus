import React, { useState } from 'react';
import { FocusCardData, SubTask, VisualizationMode } from '../types';
import FocusCard from './FocusCard';
import { FireIcon, ClockIcon, PlusIcon } from './icons';
import { NaturalLanguageTodoInput } from './NaturalLanguageTodoInput';
import { ExtractedTodo } from '../services/geminiService';

interface DashboardProps {
  cards: FocusCardData[];
  mode: VisualizationMode;
  onToggleMode: (mode: VisualizationMode) => void;
  onReorderSubTask: (focusCardId: string, subTaskId: string, direction: 'up' | 'down') => void;
  onReorderCard: (cardId: string, direction: 'up' | 'down') => void;
  onUpdateCard: (cardId: string, field: keyof FocusCardData, value: string | number) => void;
  onUpdateSubTask: (cardId: string, taskId: string, field: keyof SubTask, value: string | number | boolean) => void;
  onAddCard: () => void;
  onDeleteCard: (cardId: string) => void;
  onAddSubTask: (cardId: string) => void;
  onDeleteSubTask: (cardId: string, taskId: string) => void;
  onExtractedTodos: (todos: ExtractedTodo[]) => void;
}

const Dashboard: React.FC<DashboardProps> = (props) => {
  const { cards, mode, onToggleMode, onAddCard } = props;
  const [expandedCardId, setExpandedCardId] = useState<string | null>(cards.length > 0 ? cards[0].id : null);

  const handleCardClick = (cardId: string) => {
    setExpandedCardId(prevId => (prevId === cardId ? null : cardId));
  };

  const Toggle = () => {
    const baseButtonClasses = "px-4 py-2.5 rounded-lg flex items-center gap-2 font-medium transition-all duration-200";
    const activeButtonClasses = "bg-indigo-600 text-white shadow-md scale-[1.02]";
    const inactiveButtonClasses = "bg-gray-700/50 text-gray-300 hover:bg-gray-600/70 hover:text-white";

    return (
      <div className="flex bg-gray-800/50 p-1.5 rounded-xl space-x-1 shadow-inner" role="group" aria-label="Visualization mode">
        <button
          onClick={() => onToggleMode(VisualizationMode.Importance)}
          className={`${baseButtonClasses} ${mode === VisualizationMode.Importance ? activeButtonClasses : inactiveButtonClasses}`}
          aria-pressed={mode === VisualizationMode.Importance}
          aria-label="View by importance"
        >
          <FireIcon className="w-5 h-5" />
          <span className="hidden sm:inline">By Importance</span>
        </button>
        <button
          onClick={() => onToggleMode(VisualizationMode.TimeInvested)}
          className={`${baseButtonClasses} ${mode === VisualizationMode.TimeInvested ? activeButtonClasses : inactiveButtonClasses}`}
          aria-pressed={mode === VisualizationMode.TimeInvested}
          aria-label="View by time invested"
        >
          <ClockIcon className="w-5 h-5" />
          <span className="hidden sm:inline">By Time</span>
        </button>
      </div>
    );
  };

  return (
    <div className="flex flex-col gap-8 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-3">
            <h2 className="text-3xl font-bold text-white tracking-tight">My Focus Areas</h2>
            <button
              onClick={onAddCard}
              className="flex items-center gap-2 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-500 hover:to-emerald-500 text-white font-medium px-4 py-2 rounded-lg transition-all duration-200 shadow-md hover:shadow-lg hover:scale-[1.02]"
              aria-label="Add new focus area"
            >
              <PlusIcon className="w-5 h-5" />
              <span className="hidden sm:inline">Add Focus</span>
            </button>
          </div>
          <p className="text-sm text-gray-400">Organize and prioritize what matters most</p>
        </div>
        <Toggle />
      </div>

      <NaturalLanguageTodoInput
        existingFocusAreas={cards}
        onTodosExtracted={props.onExtractedTodos}
      />

      {cards.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 px-4 text-center animate-fade-in">
          <div className="w-24 h-24 bg-gray-800 rounded-full flex items-center justify-center mb-6 shadow-inner">
            <ViewGridIcon className="w-12 h-12 text-gray-600" />
          </div>
          <h3 className="text-2xl font-bold text-white mb-3">No Focus Areas Yet</h3>
          <p className="text-gray-400 mb-6 max-w-md">
            Get started by creating your first focus area or use AI to extract tasks from natural language.
          </p>
          <div className="flex flex-col sm:flex-row gap-3">
            <button
              onClick={onAddCard}
              className="flex items-center gap-2 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-500 hover:to-emerald-500 text-white font-medium px-6 py-3 rounded-lg transition-all duration-200 shadow-md hover:shadow-lg"
            >
              <PlusIcon className="w-5 h-5" />
              Create Focus Area
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-fade-in">
          {cards.map((card, index) => (
            <FocusCard
              key={card.id}
              cardData={card}
              displayMetric={mode === VisualizationMode.Importance ? card.importance : card.timeInvested}
              isExpanded={expandedCardId === card.id}
              onClick={() => handleCardClick(card.id)}
              isFirst={index === 0}
              isLast={index === cards.length - 1}
              {...props}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default Dashboard;
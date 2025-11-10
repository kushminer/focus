import React, { useState } from 'react';
import { FocusCardData, SubTask, VisualizationMode } from '../types';
import FocusCard from './FocusCard';
import { FireIcon, ClockIcon, PlusIcon } from './icons';
import { NaturalLanguageTodoInput } from './NaturalLanguageTodoInput';
import { SmartTaskRecommender } from './SmartTaskRecommender';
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
  const [highlightedTaskId, setHighlightedTaskId] = useState<string | null>(null);

  const handleCardClick = (cardId: string) => {
    setExpandedCardId(prevId => (prevId === cardId ? null : cardId));
  };

  const handleTaskSelected = (focusArea: string, taskId: string) => {
    // Find the card with this focus area
    const card = cards.find(c => c.title === focusArea);
    if (card) {
      // Expand the card and highlight the task
      setExpandedCardId(card.id);
      setHighlightedTaskId(taskId);

      // Scroll to the card
      setTimeout(() => {
        const cardElement = document.getElementById(`focus-card-${card.id}`);
        if (cardElement) {
          cardElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }, 100);

      // Remove highlight after a few seconds
      setTimeout(() => {
        setHighlightedTaskId(null);
      }, 5000);
    }
  };

  const Toggle = () => {
    const baseButtonClasses = "px-4 py-2 rounded-md flex items-center gap-2 font-semibold transition-all duration-300";
    const activeButtonClasses = "bg-indigo-600 text-white shadow-lg";
    const inactiveButtonClasses = "bg-gray-700 text-gray-300 hover:bg-gray-600";
    
    return (
      <div className="flex bg-gray-800 p-1 rounded-lg space-x-1">
        <button 
          onClick={() => onToggleMode(VisualizationMode.Importance)}
          className={`${baseButtonClasses} ${mode === VisualizationMode.Importance ? activeButtonClasses : inactiveButtonClasses}`}
        >
          <FireIcon className="w-5 h-5" />
          By Importance
        </button>
        <button 
          onClick={() => onToggleMode(VisualizationMode.TimeInvested)}
          className={`${baseButtonClasses} ${mode === VisualizationMode.TimeInvested ? activeButtonClasses : inactiveButtonClasses}`}
        >
          <ClockIcon className="w-5 h-5" />
          By Time Invested
        </button>
      </div>
    );
  };

  return (
    <div className="flex flex-col gap-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
        <div className="flex items-center gap-4">
          <h2 className="text-2xl font-bold text-gray-200">My Life Focuses</h2>
          <button onClick={onAddCard} className="flex items-center gap-2 bg-green-600 hover:bg-green-500 text-white font-semibold px-3 py-2 rounded-lg transition-colors duration-200">
            <PlusIcon className="w-5 h-5" />
            <span className="hidden sm:inline">Add New Focus</span>
          </button>
        </div>
        <Toggle />
      </div>

      <NaturalLanguageTodoInput
        existingFocusAreas={cards}
        onTodosExtracted={props.onExtractedTodos}
      />

      <SmartTaskRecommender
        focusAreas={cards}
        onTaskSelected={handleTaskSelected}
      />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {cards.map((card, index) => (
          <FocusCard
            key={card.id}
            cardData={card}
            displayMetric={mode === VisualizationMode.Importance ? card.importance : card.timeInvested}
            isExpanded={expandedCardId === card.id}
            onClick={() => handleCardClick(card.id)}
            isFirst={index === 0}
            isLast={index === cards.length - 1}
            highlightedTaskId={highlightedTaskId}
            {...props}
          />
        ))}
      </div>
    </div>
  );
};

export default Dashboard;
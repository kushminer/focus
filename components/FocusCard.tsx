import React from 'react';
import { FocusCardData, SubTask } from '../types';
import SubTaskCard from './SubTaskCard';
import { FireIcon, ClockIcon, TrashIcon, PlusIcon, ArrowUpIcon, ArrowDownIcon } from './icons';

// Moved out of component to prevent re-creation on render and input focus loss.
const EditableInput = ({ value, onChange, className = '' }: { value: string; onChange: (e: React.ChangeEvent<HTMLInputElement>) => void; className?: string }) => (
  <input
    type="text"
    value={value}
    onChange={onChange}
    onClick={e => e.stopPropagation()}
    className={`bg-transparent p-0 m-0 border-none text-white focus:ring-0 w-full truncate ${className}`}
  />
);

const EditableNumberInput = ({ value, onChange, max, className = '' }: { value: number; onChange: (e: React.ChangeEvent<HTMLInputElement>) => void; max?: number; className?: string }) => (
  <input
      type="number"
      value={value}
      max={max}
      onChange={onChange}
      onClick={e => e.stopPropagation()}
      className={`bg-gray-700/60 rounded-md p-1 border-none focus:ring-2 focus:ring-indigo-500 w-16 text-center font-bold ${className}`}
  />
);

const COLORS = [
    'bg-red-600', 'bg-orange-600', 'bg-yellow-600', 'bg-green-600',
    'bg-teal-600', 'bg-blue-600', 'bg-indigo-600', 'bg-purple-600',
    'bg-pink-600', 'bg-gray-500'
];

const ColorPicker = ({ currentColor, onColorSelect }: { currentColor: string, onColorSelect: (color: string) => void }) => {
    const [isOpen, setIsOpen] = React.useState(false);
    return (
        <div className="relative">
            <button onClick={(e) => { e.stopPropagation(); setIsOpen(!isOpen); }} className={`w-6 h-6 rounded-full ${currentColor} border-2 border-white/50`}></button>
            {isOpen && (
                <div className="absolute right-0 mt-2 w-32 bg-gray-700 rounded-md shadow-lg z-20 p-2 grid grid-cols-5 gap-1.5">
                    {COLORS.map(c => (
                        <button key={c} onClick={(e) => { e.stopPropagation(); onColorSelect(c); setIsOpen(false); }} className={`w-6 h-6 rounded-full ${c} border-2 ${currentColor === c ? 'border-white' : 'border-transparent'}`}></button>
                    ))}
                </div>
            )}
        </div>
    )
};

interface FocusCardProps {
  cardData: FocusCardData;
  displayMetric: number;
  isExpanded: boolean;
  onClick: () => void;
  onReorderSubTask: (focusCardId: string, subTaskId: string, direction: 'up' | 'down') => void;
  onReorderCard: (cardId: string, direction: 'up' | 'down') => void;
  onUpdateCard: (cardId: string, field: keyof FocusCardData, value: string | number) => void;
  onUpdateSubTask: (cardId: string, taskId: string, field: keyof SubTask, value: string | number | boolean) => void;
  onDeleteCard: (cardId: string) => void;
  onAddSubTask: (cardId: string) => void;
  onDeleteSubTask: (cardId: string, taskId: string) => void;
  isFirst: boolean;
  isLast: boolean;
}

const FocusCard: React.FC<FocusCardProps> = (props) => {
  const { cardData, isExpanded, onClick, onReorderSubTask, onReorderCard, onUpdateCard, onUpdateSubTask, onDeleteCard, onAddSubTask, onDeleteSubTask, isFirst, isLast } = props;
  const { id, title, importance, timeInvested, subTasks, color } = cardData;
  const topTask = subTasks.length > 0 ? subTasks[0] : null;

  const handleContainerClick = (e: React.MouseEvent) => {
      // Prevent click from propagating if it's from an input or button
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLButtonElement || (e.target as HTMLElement).closest('button')) {
          return;
      }
      onClick();
  }

  const handleDeleteClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onDeleteCard(id);
  }
  
  const handleReorderCardClick = (e: React.MouseEvent, direction: 'up' | 'down') => {
    e.stopPropagation();
    onReorderCard(id, direction);
  }

  const handleAddSubTaskClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onAddSubTask(id);
  }
  
  const reorderButtonClasses = "p-1.5 rounded-full bg-black/20 hover:bg-indigo-500/80 text-white transition-colors duration-200 flex-shrink-0 disabled:opacity-30 disabled:hover:bg-black/20 disabled:cursor-not-allowed";

  return (
    <div
      onClick={handleContainerClick}
      role="article"
      aria-label={`Focus area: ${title}`}
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onClick();
        }
      }}
      className="w-full flex flex-col bg-gray-800 rounded-xl shadow-lg border border-gray-700 transition-all duration-300 ease-in-out transform hover:border-indigo-500 hover:shadow-xl hover:scale-[1.02] cursor-pointer focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:ring-offset-gray-900"
    >
      <div className={`p-4 rounded-t-xl ${color} ${!isExpanded ? 'rounded-b-xl' : ''} transition-all duration-300 flex justify-between items-center gap-2`}>
        <div className="flex-grow min-w-0">
          {isExpanded ? (
            <EditableInput value={title} onChange={(e) => onUpdateCard(id, 'title', e.target.value)} className="text-xl font-bold" />
          ) : (
            <h3 className="text-xl font-bold text-white truncate">{title}</h3>
          )}
        </div>
        {isExpanded && (
            <div className="flex items-center gap-2">
                <button
                  onClick={(e) => handleReorderCardClick(e, 'up')}
                  disabled={isFirst}
                  className={reorderButtonClasses}
                  aria-label="Move focus area up"
                >
                    <ArrowUpIcon className="w-4 h-4" />
                </button>
                <button
                  onClick={(e) => handleReorderCardClick(e, 'down')}
                  disabled={isLast}
                  className={reorderButtonClasses}
                  aria-label="Move focus area down"
                >
                    <ArrowDownIcon className="w-4 h-4" />
                </button>
                <button
                  onClick={handleDeleteClick}
                  className="p-1.5 rounded-full bg-black/20 hover:bg-red-500/80 text-white transition-colors duration-200 flex-shrink-0"
                  aria-label={`Delete ${title}`}
                >
                    <TrashIcon className="w-4 h-4" />
                </button>
            </div>
        )}
      </div>
      
      {isExpanded ? (
        <div className="p-4">
          <div className="flex justify-between text-sm text-gray-400 mb-4 items-center">
            <div className="flex items-center gap-1.5">
              <FireIcon className="w-4 h-4 text-orange-400" />
              <span>Importance: </span>
              <EditableNumberInput value={importance} onChange={(e) => onUpdateCard(id, 'importance', parseFloat(e.target.value))} max={10} />
            </div>
             <ColorPicker currentColor={color} onColorSelect={(newColor) => onUpdateCard(id, 'color', newColor)} />
            <div className="flex items-center gap-1.5">
              <ClockIcon className="w-4 h-4 text-sky-400" />
              <span>Time (h/wk): </span>
              <span className="bg-gray-700/60 rounded-md p-1 font-bold w-16 text-center">{timeInvested.toFixed(1)}</span>
            </div>
          </div>
          <div className="flex-grow space-y-2">
              <div className="flex justify-between items-center mb-2 border-b border-gray-600 pb-1">
                <h4 className="text-sm font-semibold text-gray-400">Priorities</h4>
                <button
                  onClick={handleAddSubTaskClick}
                  className="flex items-center gap-1 text-xs bg-indigo-600 hover:bg-indigo-500 text-white font-semibold px-2 py-1 rounded-md transition-colors duration-200"
                  aria-label="Add new priority"
                >
                    <PlusIcon className="w-3 h-3" /> Add
                </button>
              </div>
              {subTasks.map((task, index) => (
                  <SubTaskCard
                      key={task.id}
                      task={task}
                      onReorder={(direction) => onReorderSubTask(id, task.id, direction)}
                      onUpdate={(field, value) => onUpdateSubTask(id, task.id, field, value)}
                      onDelete={() => onDeleteSubTask(id, task.id)}
                      isFirst={index === 0}
                      isLast={index === subTasks.length - 1}
                  />
              ))}
              {subTasks.length === 0 && <p className="text-center text-gray-500 text-sm py-4">Add a priority to get started.</p>}
          </div>
        </div>
      ) : (
        <div className="p-4">
          {topTask ? (
            <div>
              <p className="text-xs text-gray-400 font-semibold mb-1 uppercase tracking-wider">Top Priority</p>
              <p className="text-gray-200 truncate">{topTask.description}</p>
            </div>
          ) : (
            <p className="text-gray-400">No priorities defined.</p>
          )}
        </div>
      )}
    </div>
  );
};

export default FocusCard;
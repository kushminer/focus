import React from 'react';
import { SubTask } from '../types';
import { ArrowUpIcon, ArrowDownIcon, XCircleIcon } from './icons';

interface SubTaskCardProps {
  task: SubTask;
  onReorder: (direction: 'up' | 'down') => void;
  onUpdate: (field: keyof SubTask, value: string | number | boolean) => void;
  onDelete: () => void;
  isFirst: boolean;
  isLast: boolean;
}

const SubTaskCard: React.FC<SubTaskCardProps> = ({ task, onReorder, onUpdate, onDelete, isFirst, isLast }) => {
  
  const buttonClasses = "p-1 rounded-full text-gray-400 hover:bg-gray-600 hover:text-white transition-colors duration-200 disabled:opacity-30 disabled:hover:bg-transparent disabled:cursor-not-allowed";

  const handleReorderClick = (e: React.MouseEvent, direction: 'up' | 'down') => {
    e.stopPropagation();
    onReorder(direction);
  };
  
  const handleDeleteClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onDelete();
  };

  return (
    <div className={`bg-gray-700/50 p-3 rounded-md flex items-center justify-between gap-2 group transition-all duration-200 ${task.completed ? 'opacity-50' : 'opacity-100'} hover:bg-gray-700/70`}>
      <div className="flex items-center gap-3 flex-1">
        <input
            type="checkbox"
            checked={task.completed}
            onChange={() => onUpdate('completed', !task.completed)}
            onClick={(e) => e.stopPropagation()}
            className="w-5 h-5 bg-gray-600 border-gray-500 text-indigo-500 rounded focus:ring-indigo-600 focus:ring-offset-2 focus:ring-offset-gray-700 cursor-pointer"
            aria-label={`Mark "${task.description}" as ${task.completed ? 'incomplete' : 'complete'}`}
        />
        <div className="flex-1">
            <input
                type="text"
                value={task.description}
                onChange={(e) => onUpdate('description', e.target.value)}
                onClick={(e) => e.stopPropagation()}
                className={`bg-transparent w-full text-sm text-gray-200 focus:ring-0 border-none p-0 ${task.completed ? 'line-through' : ''}`}
                placeholder="Priority description..."
                aria-label="Task description"
            />
            <div className="text-xs text-gray-400 flex flex-wrap items-center gap-x-3 gap-y-1 mt-1">
                <div className="flex items-center gap-1">
                    <span>Est.</span>
                    <input
                        type="number"
                        step="0.5"
                        value={task.timeToExecute}
                        onChange={(e) => onUpdate('timeToExecute', parseFloat(e.target.value) || 0)}
                        onClick={(e) => e.stopPropagation()}
                        className="bg-transparent w-12 p-0 border-none focus:ring-0 text-center"
                    />
                    <span>hours</span>
                </div>
                <div className="flex items-center gap-1">
                    <span>Due:</span>
                    <input
                        type="date"
                        value={task.dueDate || ''}
                        onChange={(e) => onUpdate('dueDate', e.target.value)}
                        onClick={(e) => e.stopPropagation()}
                        className="bg-transparent p-0 border-none focus:ring-0 text-gray-400 cursor-pointer"
                        style={{ colorScheme: 'dark' }}
                    />
                </div>
            </div>
        </div>
      </div>
      <div className="flex items-center">
        <div className="flex flex-col opacity-0 group-hover:opacity-100 transition-opacity duration-200">
            <button
              onClick={(e) => handleReorderClick(e, 'up')}
              disabled={isFirst}
              className={buttonClasses}
              aria-label="Move task up"
            >
              <ArrowUpIcon className="w-4 h-4" />
            </button>
            <button
              onClick={(e) => handleReorderClick(e, 'down')}
              disabled={isLast}
              className={buttonClasses}
              aria-label="Move task down"
            >
              <ArrowDownIcon className="w-4 h-4" />
            </button>
        </div>
         <button
           onClick={handleDeleteClick}
           className={`${buttonClasses} opacity-0 group-hover:opacity-100 transition-opacity duration-200 hover:text-red-400`}
           aria-label={`Delete task: ${task.description}`}
         >
            <XCircleIcon className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
};

export default SubTaskCard;
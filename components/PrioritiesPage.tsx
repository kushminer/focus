import React from 'react';
import { FocusCardData, SubTask } from '../types';

interface TaskWithParent extends SubTask {
    parentFocus: string;
    parentColor: string;
    parentId: string;
}

interface PrioritiesPageProps {
    cards: FocusCardData[];
    onUpdateSubTask: (cardId: string, taskId: string, field: keyof SubTask, value: string | number | boolean) => void;
}

const getTaskGroup = (task: SubTask): string => {
    if (!task.dueDate) return 'No Due Date';

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Parse the date string as UTC to avoid timezone shifts
    const [year, month, day] = task.dueDate.split('-').map(Number);
    const dueDate = new Date(Date.UTC(year, month - 1, day));
    
    const diffTime = dueDate.getTime() - today.getTime();
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays < 0) return 'Overdue';
    if (diffDays === 0) return 'Today';
    if (diffDays <= 7) return 'This Week';
    if (diffDays <= 30) return 'This Month';
    return 'Future';
};


const PrioritiesPage: React.FC<PrioritiesPageProps> = ({ cards, onUpdateSubTask }) => {
    const allTasks: TaskWithParent[] = cards.flatMap(card =>
        card.subTasks.map(task => ({
            ...task,
            parentFocus: card.title,
            parentColor: card.color,
            parentId: card.id,
        }))
    ).filter(task => !task.completed);

    const groupedTasks = allTasks.reduce((acc, task) => {
        const group = getTaskGroup(task);
        if (!acc[group]) {
            acc[group] = [];
        }
        acc[group].push(task);
        return acc;
    }, {} as Record<string, TaskWithParent[]>);
    
    const groupOrder = ['Overdue', 'Today', 'This Week', 'This Month', 'Future', 'No Due Date'];

    return (
        <div className="max-w-4xl mx-auto flex flex-col gap-8 animate-fade-in">
            <div>
                <h2 className="text-3xl font-bold text-white mb-2 tracking-tight">Upcoming Priorities</h2>
                <p className="text-sm text-gray-400">All your upcoming, non-completed priorities across all focus areas, grouped by due date.</p>
            </div>

            {groupOrder.map(groupName => (
                groupedTasks[groupName] && groupedTasks[groupName].length > 0 && (
                    <div key={groupName} className="bg-gray-800 border border-gray-700 rounded-xl p-6 shadow-lg">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-xl font-bold text-indigo-300">{groupName}</h3>
                            <span className="text-xs font-semibold text-gray-400 bg-gray-700 px-3 py-1 rounded-full">
                                {groupedTasks[groupName].length} task{groupedTasks[groupName].length !== 1 ? 's' : ''}
                            </span>
                        </div>
                        <ul className="space-y-3" role="list">
                            {groupedTasks[groupName]
                                .sort((a,b) => (new Date(a.dueDate || 0) > new Date(b.dueDate || 0) ? 1 : -1))
                                .map(task => (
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
                                    <div className="flex-shrink-0 text-right sm:text-left ml-8 sm:ml-0">
                                        {task.dueDate && (
                                            <p className="text-sm font-medium text-gray-300 mb-1">
                                                {new Date(task.dueDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' })}
                                            </p>
                                        )}
                                        <p className="text-xs text-gray-400">{task.timeToExecute}h estimated</p>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    </div>
                )
            ))}
            {allTasks.length === 0 && (
                 <div className="bg-gray-800 border border-gray-700 rounded-xl p-16 text-center animate-fade-in">
                    <div className="w-20 h-20 bg-green-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
                        <svg className="w-10 h-10 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                    </div>
                    <h3 className="text-xl font-bold text-white mb-2">All Caught Up!</h3>
                    <p className="text-gray-400">All your priorities are completed. Great job!</p>
                 </div>
            )}
        </div>
    );
};

export default PrioritiesPage;
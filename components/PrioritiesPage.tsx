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
        <div className="max-w-4xl mx-auto flex flex-col gap-8">
            <div>
                <h2 className="text-3xl font-bold text-white mb-2">Upcoming Priorities</h2>
                <p className="text-gray-400">All your upcoming, non-completed priorities across all focus areas, grouped by due date.</p>
            </div>

            {groupOrder.map(groupName => (
                groupedTasks[groupName] && groupedTasks[groupName].length > 0 && (
                    <div key={groupName} className="bg-gray-800 border border-gray-700 rounded-xl p-6">
                        <h3 className="text-xl font-bold mb-4 text-indigo-300">{groupName}</h3>
                        <ul className="space-y-4">
                            {groupedTasks[groupName]
                                .sort((a,b) => (new Date(a.dueDate || 0) > new Date(b.dueDate || 0) ? 1 : -1))
                                .map(task => (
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
                                    <div className="flex-shrink-0 text-right">
                                        {task.dueDate && (
                                            <p className="text-sm font-semibold text-gray-300">
                                                Due: {new Date(task.dueDate).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' })}
                                            </p>
                                        )}
                                        <p className="text-sm text-gray-400">Est. {task.timeToExecute}h</p>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    </div>
                )
            ))}
            {allTasks.length === 0 && (
                 <div className="bg-gray-800 border border-gray-700 rounded-xl p-12 text-center">
                    <p className="text-gray-400">All priorities are completed. Great job!</p>
                 </div>
            )}
        </div>
    );
};

export default PrioritiesPage;
import React, { useState, useCallback, useEffect } from 'react';
import { FocusCardData, SubTask, VisualizationMode, Page, DeletedFocusCardData } from './types';
import { INITIAL_DATA } from './data/initialData';
import Dashboard from './components/Dashboard';
import SummaryPage from './components/SummaryPage';
import { Header } from './components/Header';
import DeletedBinPage from './components/DeletedBinPage';
import PrioritiesPage from './components/PrioritiesPage';
import { ExtractedTodo } from './services/geminiService';
import { ToastContainer, useToast } from './components/Toast';

const STORAGE_KEY = 'focusDashboardState';

const loadState = () => {
  try {
    const serializedState = localStorage.getItem(STORAGE_KEY);
    if (serializedState === null) {
      return undefined;
    }
    return JSON.parse(serializedState);
  } catch (err) {
    console.error("Could not load state", err);
    return undefined;
  }
};

const App: React.FC = () => {
  const savedState = loadState();
  const { toasts, showToast, dismissToast } = useToast();

  const [cards, setCards] = useState<FocusCardData[]>(savedState?.cards || INITIAL_DATA);
  const [deletedCards, setDeletedCards] = useState<DeletedFocusCardData[]>(savedState?.deletedCards || []);
  const [deletionPeriod, setDeletionPeriod] = useState<number>(savedState?.deletionPeriod || 30); // days
  const [visualizationMode, setVisualizationMode] = useState<VisualizationMode>(savedState?.visualizationMode || VisualizationMode.Importance);
  const [currentPage, setCurrentPage] = useState<Page>(savedState?.currentPage || 'dashboard');

  // Effect to save state to localStorage whenever it changes
  useEffect(() => {
    try {
      const stateToSave = {
        cards,
        deletedCards,
        deletionPeriod,
        visualizationMode,
        currentPage,
      };
      const serializedState = JSON.stringify(stateToSave);
      localStorage.setItem(STORAGE_KEY, serializedState);
    } catch (err) {
      console.error("Could not save state", err);
    }
  }, [cards, deletedCards, deletionPeriod, visualizationMode, currentPage]);


  // Auto-purge old items from the bin on load or when settings change
  useEffect(() => {
    const now = Date.now();
    const cutoff = now - deletionPeriod * 24 * 60 * 60 * 1000;
    const keptCards = deletedCards.filter(card => card.deletedAt > cutoff);
    if (keptCards.length !== deletedCards.length) {
        setDeletedCards(keptCards);
    }
  }, [deletionPeriod, cards]); // Run on load

  const updateCardTimeInvested = (cards: FocusCardData[], cardId: string): FocusCardData[] => {
    return cards.map(card => {
        if (card.id === cardId) {
            const totalHours = card.subTasks
                .filter(t => !t.completed)
                .reduce((sum, task) => sum + (Number(task.timeToExecute) || 0), 0);
            return { ...card, timeInvested: totalHours };
        }
        return card;
    });
  };

  const handleReorderSubTask = useCallback((focusCardId: string, subTaskId: string, direction: 'up' | 'down') => {
    setCards(prevCards => {
      const newCards = [...prevCards];
      const cardIndex = newCards.findIndex(c => c.id === focusCardId);
      if (cardIndex === -1) return prevCards;

      const card = { ...newCards[cardIndex] };
      const taskIndex = card.subTasks.findIndex(t => t.id === subTaskId);
      if (taskIndex === -1) return prevCards;

      const targetIndex = direction === 'up' ? taskIndex - 1 : taskIndex + 1;
      if (targetIndex < 0 || targetIndex >= card.subTasks.length) return prevCards;

      const newSubTasks = [...card.subTasks];
      [newSubTasks[taskIndex], newSubTasks[targetIndex]] = [newSubTasks[targetIndex], newSubTasks[taskIndex]];
      
      card.subTasks = newSubTasks;
      newCards[cardIndex] = card;
      return newCards;
    });
  }, []);

  const handleReorderCard = useCallback((cardId: string, direction: 'up' | 'down') => {
    setCards(prevCards => {
        const cardIndex = prevCards.findIndex(c => c.id === cardId);
        if (cardIndex === -1) return prevCards;

        const targetIndex = direction === 'up' ? cardIndex - 1 : cardIndex + 1;
        if (targetIndex < 0 || targetIndex >= prevCards.length) return prevCards;

        const newCards = [...prevCards];
        [newCards[cardIndex], newCards[targetIndex]] = [newCards[targetIndex], newCards[cardIndex]];
        return newCards;
    });
  }, []);

  const handleUpdateCard = useCallback((cardId: string, field: keyof FocusCardData, value: string | number) => {
    setCards(prev => prev.map(card => card.id === cardId ? { ...card, [field]: value } : card));
  }, []);
  
  const handleUpdateSubTask = useCallback((cardId: string, taskId: string, field: keyof SubTask, value: string | number | boolean) => {
    setCards(prev => {
      let newCards = prev.map(card => {
        if (card.id === cardId) {
          return {
            ...card,
            subTasks: card.subTasks.map(task => 
              task.id === taskId ? { ...task, [field]: value } : task
            ),
          };
        }
        return card;
      });
      if (field === 'timeToExecute' || field === 'completed') {
          newCards = updateCardTimeInvested(newCards, cardId);
      }
      return newCards;
    });
  }, []);

  const handleAddCard = useCallback(() => {
    const newCard: FocusCardData = {
      id: `card-${Date.now()}`,
      title: 'New Focus Area',
      importance: 5,
      timeInvested: 1,
      color: 'bg-gray-500',
      subTasks: [{ id: `subtask-${Date.now()}`, description: 'Define first priority', timeToExecute: 1, completed: false }],
    };
    setCards(prev => [...prev, newCard]);
    showToast('New focus area created', 'success');
  }, [showToast]);

  const handleDeleteCard = useCallback((cardId: string) => {
    const cardToDelete = cards.find(card => card.id === cardId);
    if (cardToDelete) {
        const deletedCard = { ...cardToDelete, deletedAt: Date.now() };
        setDeletedCards(prev => [...prev, deletedCard]);
        setCards(prev => prev.filter(card => card.id !== cardId));

        showToast(`"${cardToDelete.title}" moved to bin`, 'info', {
          label: 'Undo',
          onClick: () => {
            setCards(prev => [...prev, cardToDelete]);
            setDeletedCards(prev => prev.filter(c => c.id !== cardId));
            showToast('Focus area restored', 'success');
          }
        });
    }
  }, [cards, showToast]);

  const handleAddSubTask = useCallback((cardId: string) => {
    setCards(prev => {
        let newCards = prev.map(card => {
            if (card.id === cardId) {
                const newSubTask: SubTask = {
                    id: `subtask-${Date.now()}`,
                    description: 'New priority',
                    timeToExecute: 1,
                    completed: false,
                };
                return { ...card, subTasks: [...card.subTasks, newSubTask] };
            }
            return card;
        });
        return updateCardTimeInvested(newCards, cardId);
    });
  }, []);

  const handleDeleteSubTask = useCallback((cardId: string, taskId: string) => {
    setCards(prev => {
        let newCards = prev.map(card => {
            if (card.id === cardId) {
                return { ...card, subTasks: card.subTasks.filter(task => task.id !== taskId) };
            }
            return card;
        });
        return updateCardTimeInvested(newCards, cardId);
    });
  }, []);

  const handleRestoreCard = useCallback((cardId: string) => {
    const cardToRestore = deletedCards.find(card => card.id === cardId);
    if (cardToRestore) {
        const { deletedAt, ...originalCard } = cardToRestore;
        setCards(prev => [...prev, originalCard]);
        setDeletedCards(prev => prev.filter(card => card.id !== cardId));
        showToast(`"${originalCard.title}" restored`, 'success');
    }
  }, [deletedCards, showToast]);

  const handlePermanentlyDeleteCard = useCallback((cardId: string) => {
    const card = deletedCards.find(c => c.id === cardId);
    setDeletedCards(prev => prev.filter(card => card.id !== cardId));
    if (card) {
      showToast(`"${card.title}" permanently deleted`, 'info');
    }
  }, [deletedCards, showToast]);

  const handleExtractedTodos = useCallback((extractedTodos: ExtractedTodo[]) => {
    const taskCount = extractedTodos.length;
    setCards(prevCards => {
      let newCards = [...prevCards];
      const newFocusAreas: FocusCardData[] = [];

      extractedTodos.forEach(todo => {
        // Create the subtask from extracted todo
        const newSubTask: SubTask = {
          id: `subtask-${Date.now()}-${Math.random()}`,
          description: todo.task,
          timeToExecute: todo.timeToExecute,
          completed: false,
          dueDate: todo.dueDate,
        };

        if (todo.isNewFocusArea) {
          // Create a new focus area
          const existingNewArea = newFocusAreas.find(area => area.title === todo.focusArea);
          if (existingNewArea) {
            // Add to the new area we're creating in this batch
            existingNewArea.subTasks.push(newSubTask);
          } else {
            // Create a brand new focus area
            const newCard: FocusCardData = {
              id: `card-${Date.now()}-${Math.random()}`,
              title: todo.focusArea,
              importance: todo.importance || 5,
              timeInvested: todo.timeToExecute,
              color: todo.color || 'bg-blue-500',
              subTasks: [newSubTask],
            };
            newFocusAreas.push(newCard);
          }
        } else {
          // Try to find existing focus area (case-insensitive)
          const existingCardIndex = newCards.findIndex(
            card => card.title.toLowerCase() === todo.focusArea.toLowerCase()
          );

          if (existingCardIndex !== -1) {
            // Add subtask to existing card
            newCards[existingCardIndex] = {
              ...newCards[existingCardIndex],
              subTasks: [...newCards[existingCardIndex].subTasks, newSubTask],
            };
            // Update time invested
            newCards = updateCardTimeInvested(newCards, newCards[existingCardIndex].id);
          } else {
            // Fallback: create new focus area if not found
            const newCard: FocusCardData = {
              id: `card-${Date.now()}-${Math.random()}`,
              title: todo.focusArea,
              importance: todo.importance || 5,
              timeInvested: todo.timeToExecute,
              color: todo.color || 'bg-blue-500',
              subTasks: [newSubTask],
            };
            newFocusAreas.push(newCard);
          }
        }
      });

      return [...newCards, ...newFocusAreas];
    });
    showToast(`${taskCount} task${taskCount !== 1 ? 's' : ''} added successfully`, 'success');
  }, [showToast]);

  const renderPage = () => {
    switch (currentPage) {
        case 'dashboard':
            return <Dashboard
                cards={cards}
                mode={visualizationMode}
                onToggleMode={setVisualizationMode}
                onReorderSubTask={handleReorderSubTask}
                onReorderCard={handleReorderCard}
                onUpdateCard={handleUpdateCard}
                onUpdateSubTask={handleUpdateSubTask}
                onAddCard={handleAddCard}
                onDeleteCard={handleDeleteCard}
                onAddSubTask={handleAddSubTask}
                onDeleteSubTask={handleDeleteSubTask}
                onExtractedTodos={handleExtractedTodos}
            />;
        case 'priorities':
            return <PrioritiesPage cards={cards} onUpdateSubTask={handleUpdateSubTask} />;
        case 'summary':
            return <SummaryPage cards={cards} onUpdateSubTask={handleUpdateSubTask} />;
        case 'deleted':
            return <DeletedBinPage 
                deletedCards={deletedCards}
                deletionPeriod={deletionPeriod}
                onSetDeletionPeriod={setDeletionPeriod}
                onRestoreCard={handleRestoreCard}
                onPermanentlyDeleteCard={handlePermanentlyDeleteCard}
            />;
        default:
            return null;
    }
  }

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 font-sans">
      <Header currentPage={currentPage} setCurrentPage={setCurrentPage} />
      <main className="p-4 sm:p-6 md:p-8">
        {renderPage()}
      </main>
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
};

export default App;
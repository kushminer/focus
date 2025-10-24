
import { FocusCardData } from '../types';

export const INITIAL_DATA: FocusCardData[] = [
  {
    id: 'career',
    title: 'Career Development',
    importance: 10,
    timeInvested: 60,
    color: 'bg-blue-600',
    subTasks: [
      { id: 'c1', description: 'Complete advanced React course', timeToExecute: 40, completed: false },
      { id: 'c2', description: 'Lead the Q3 project kickoff', timeToExecute: 8, completed: false },
      { id: 'c3', description: 'Update professional portfolio', timeToExecute: 12, completed: false },
    ],
  },
  {
    id: 'health',
    title: 'Health & Fitness',
    importance: 9,
    timeInvested: 37,
    color: 'bg-green-600',
    subTasks: [
      { id: 'h1', description: 'Run a 10k race', timeToExecute: 30, completed: false },
      { id: 'h2', description: 'Incorporate strength training 3x/week', timeToExecute: 5, completed: false },
      { id: 'h3', description: 'Meal prep for the upcoming week', timeToExecute: 2, completed: false },
    ],
  },
  {
    id: 'learning',
    title: 'Personal Learning',
    importance: 7,
    timeInvested: 68.5,
    color: 'bg-purple-600',
    subTasks: [
      { id: 'l1', description: 'Read "The Pragmatic Programmer"', timeToExecute: 15, completed: false },
      { id: 'l2', description: 'Practice Spanish for 30 minutes daily', timeToExecute: 3.5, completed: false },
      { id: 'l3', description: 'Learn basics of 3D modeling in Blender', timeToExecute: 50, completed: false },
    ],
  },
    {
    id: 'finance',
    title: 'Financial Planning',
    importance: 8,
    timeInvested: 18,
    color: 'bg-yellow-600',
    subTasks: [
      { id: 'f1', description: 'Create and review monthly budget', timeToExecute: 2, completed: false },
      { id: 'f2', description: 'Research long-term investment options', timeToExecute: 10, completed: false },
      { id: 'f3', description: 'Consolidate retirement accounts', timeToExecute: 6, completed: false },
    ],
  },
];
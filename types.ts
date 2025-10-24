// Fix: Removed self-import of 'FocusCardData' that conflicted with its local declaration.

export enum VisualizationMode {
  Importance = 'importance',
  TimeInvested = 'timeInvested',
}

export type Page = 'dashboard' | 'summary' | 'deleted' | 'priorities';

export interface SubTask {
  id: string;
  description: string;
  timeToExecute: number; // in hours
  completed: boolean;
  dueDate?: string;
}

export interface FocusCardData {
  id: string;
  title: string;
  importance: number; // scale of 1-10
  timeInvested: number; // hours per week
  color: string;
  subTasks: SubTask[];
}

export interface DeletedFocusCardData extends FocusCardData {
    deletedAt: number;
}
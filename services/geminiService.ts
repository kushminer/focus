
import { GoogleGenAI } from "@google/genai";
import { SubTask, FocusCardData } from "../types";

interface TopTask extends SubTask {
    parentFocus: string;
}

export interface ExtractedTodo {
  focusArea: string;
  task: string;
  timeToExecute: number;
  dueDate?: string;
  importance?: number;
  isNewFocusArea: boolean;
  color?: string;
}

export interface ExtractedTodosResult {
  todos: ExtractedTodo[];
}

export interface RecommendedTask {
  focusArea: string;
  taskId: string;
  taskDescription: string;
  timeToExecute: number;
  dueDate?: string;
  reason: string;
}

export interface TaskRecommendationResult {
  recommendations: RecommendedTask[];
  reasoning: string;
  summary: string;
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });

export const getSummary = async (tasks: TopTask[]): Promise<string> => {
  const formattedTasks = tasks.map(t => 
    `- Task: "${t.description}" in Focus Area: ${t.parentFocus} (Estimated time: ${t.timeToExecute} hours)`
  ).join('\n');

  const prompt = `
You are a productivity expert and strategic planner.
Based on the following list of top-priority tasks, sorted by estimated completion time, provide a brief, actionable strategic plan.

Your analysis should:
1.  Identify any potential themes or overlaps between the tasks.
2.  Suggest a logical order to tackle them, considering quick wins versus long-term efforts.
3.  Offer a short, motivational summary to encourage focus.

Here are the user's current top priorities:
${formattedTasks}

Provide the output as a concise, easy-to-read plan.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    return response.text;
  } catch (error) {
    console.error("Error calling Gemini API:", error);
    throw new Error("Failed to generate summary from Gemini API.");
  }
};

export const extractTodosFromText = async (
  naturalLanguageText: string,
  existingFocusAreas: FocusCardData[]
): Promise<ExtractedTodosResult> => {
  const existingAreasText = existingFocusAreas.length > 0
    ? existingFocusAreas.map((area, idx) =>
        `${idx + 1}. "${area.title}" (Importance: ${area.importance}/10, Color: ${area.color})`
      ).join('\n')
    : "No existing focus areas.";

  const prompt = `
You are an AI assistant that extracts tasks from natural language and assigns them to focus areas.

EXISTING FOCUS AREAS:
${existingAreasText}

USER INPUT:
"${naturalLanguageText}"

YOUR TASK:
Analyze the user's input and extract all tasks. For each task, determine:
1. Which focus area it belongs to (match to existing areas if appropriate, or suggest a new one)
2. The task description (clear and actionable)
3. Estimated time to execute in hours (reasonable estimate)
4. Due date if mentioned (format: YYYY-MM-DD)
5. If creating a new focus area: suggest an importance level (1-10) and color (one of: red, blue, green, yellow, purple, pink, orange, indigo, teal, gray)

RULES:
- Try to match tasks to existing focus areas when the context is relevant
- If no existing area fits well, set isNewFocusArea to true
- Be intelligent about grouping related tasks under the same focus area
- Extract reasonable time estimates (0.5 to 8 hours typically)
- Only extract due dates if explicitly mentioned or strongly implied

RESPOND WITH VALID JSON ONLY (no markdown, no code blocks):
{
  "todos": [
    {
      "focusArea": "Focus Area Name",
      "task": "Clear task description",
      "timeToExecute": 2.5,
      "dueDate": "2025-11-15",
      "importance": 7,
      "isNewFocusArea": false,
      "color": "blue"
    }
  ]
}
`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    let responseText = response.text.trim();

    // Remove markdown code blocks if present
    responseText = responseText.replace(/```json\n?/g, '').replace(/```\n?/g, '');

    const result = JSON.parse(responseText) as ExtractedTodosResult;
    return result;
  } catch (error) {
    console.error("Error extracting todos from Gemini API:", error);
    throw new Error("Failed to extract todos. Please try rephrasing your input.");
  }
};

export const getTaskRecommendations = async (
  userQuery: string,
  focusAreas: FocusCardData[]
): Promise<TaskRecommendationResult> => {
  // Format all incomplete tasks from all focus areas
  const allTasks = focusAreas.flatMap(area =>
    area.subTasks
      .filter(task => !task.completed)
      .map(task => ({
        focusArea: area.title,
        focusImportance: area.importance,
        taskId: task.id,
        description: task.description,
        timeToExecute: task.timeToExecute,
        dueDate: task.dueDate,
      }))
  );

  if (allTasks.length === 0) {
    return {
      recommendations: [],
      reasoning: "You have no incomplete tasks! Great job staying on top of everything.",
      summary: "All caught up!",
    };
  }

  const tasksText = allTasks.map((task, idx) =>
    `${idx + 1}. "${task.description}" (Focus: ${task.focusArea}, Importance: ${task.focusImportance}/10, Time: ${task.timeToExecute}h${task.dueDate ? `, Due: ${task.dueDate}` : ''}, ID: ${task.taskId})`
  ).join('\n');

  const prompt = `
You are an intelligent productivity assistant helping a user decide what to work on right now.

USER'S QUESTION/CONSTRAINTS:
"${userQuery}"

AVAILABLE INCOMPLETE TASKS:
${tasksText}

YOUR TASK:
Analyze the user's question and their available tasks. Consider:
1. Time constraints mentioned (e.g., "45 minutes", "2 hours", "quick task")
2. Contextual constraints (e.g., "don't have my computer", "at home", "commuting", "tired")
3. Task urgency (due dates)
4. Focus area importance
5. Quick wins vs. long-term work
6. Task dependencies or logical order

Recommend the BEST tasks for the user to work on right now given their constraints.

REASONING RULES:
- If time is limited, prioritize tasks that fit within that timeframe
- If context is mentioned (e.g., "no computer"), filter out tasks that require that context
- Consider due dates - overdue or due soon tasks should be prioritized
- Balance importance with feasibility
- Suggest 1-4 tasks maximum (don't overwhelm the user)
- Be practical and motivating in your reasoning

RESPOND WITH VALID JSON ONLY (no markdown, no code blocks):
{
  "recommendations": [
    {
      "focusArea": "Focus Area Name",
      "taskId": "task-id-from-above",
      "taskDescription": "Task description",
      "timeToExecute": 0.75,
      "dueDate": "2025-11-15",
      "reason": "This task fits your 45-minute window and is overdue"
    }
  ],
  "reasoning": "Based on your 45-minute availability, I've selected tasks that you can complete in one focused session. These are prioritized by urgency and importance.",
  "summary": "You can crush 2-3 quick wins in the next 45 minutes!"
}
`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    let responseText = response.text.trim();

    // Remove markdown code blocks if present
    responseText = responseText.replace(/```json\n?/g, '').replace(/```\n?/g, '');

    const result = JSON.parse(responseText) as TaskRecommendationResult;
    return result;
  } catch (error) {
    console.error("Error getting task recommendations from Gemini API:", error);
    throw new Error("Failed to get task recommendations. Please try rephrasing your question.");
  }
};

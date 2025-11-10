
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

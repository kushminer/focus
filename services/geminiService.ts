
import { GoogleGenAI } from "@google/genai";
import { SubTask } from "../types";

interface TopTask extends SubTask {
    parentFocus: string;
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

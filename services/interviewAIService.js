
import { GoogleGenAI } from "@google/genai";

// Gemini client tabhi create karna jab API call karni ho
const getAIClient = () => {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error("GEMINI_API_KEY is missing");
  }

  return new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY
  });
};

const model = "gemini-3.5-flash";

// Gemini response se JSON extract karna
const parseJSON = (text) => {
  const cleanedText = text
    .trim()
    .replace(/```json/gi, "")
    .replace(/```/g, "")
    .trim();

  return JSON.parse(cleanedText);
};

// Gemini se interview questions generate karna
export const generateAIQuestions = async (role, difficulty) => {
  const ai = getAIClient();

  const prompt = `
    Generate exactly 5 interview questions.

    Job Role: ${role}
    Difficulty: ${difficulty}

    Return only JSON in this format:
    [
      {
        "question": "Question text",
        "topic": "Topic name"
      }
    ]
  `;

  const response = await ai.models.generateContent({
    model,
    contents: prompt
  });

  // Gemini response ko JSON mein convert karna
  const questions = parseJSON(response.text);

  // Questions ka format check karna
  if (
    !Array.isArray(questions) ||
    questions.length !== 5 ||
    !questions.every(
      (item) =>
        typeof item.question === "string" &&
        typeof item.topic === "string"
    )
  ) {
    throw new Error("Invalid questions received from Gemini");
  }

  return questions;
};

// Student ke answer ko evaluate karna
export const evaluateInterviewAnswer = async (
  question,
  answer,
  role
) => {
  const ai = getAIClient();

  const prompt = `
    Evaluate this interview answer.

    Job Role: ${role}
    Question: ${question}
    Student Answer: ${answer}

    Give marks out of 10 and simple feedback.

    Return only JSON:
    {
      "score": 0,
      "feedback": "Your feedback"
    }
  `;

  const response = await ai.models.generateContent({
    model,
    contents: prompt
  });

  // Gemini response ko JSON mein convert karna
  const evaluation = parseJSON(response.text);

  // Evaluation ka format check karna
  if (
    typeof evaluation.score !== "number" ||
    typeof evaluation.feedback !== "string"
  ) {
    throw new Error("Invalid evaluation received from Gemini");
  }

  return evaluation;
};

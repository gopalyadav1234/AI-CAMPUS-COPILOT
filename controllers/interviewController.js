
import Interview from "../models/Interview.js";
import interviewQuestions from "../data/interviewQuestions.js";

import {
  generateAIQuestions,
  evaluateInterviewAnswer
} from "../services/interviewAIService.js";

// Backup questions mein se 5 random questions select karna
const getBackupQuestions = (role, difficulty) => {
  const questions = interviewQuestions[role]?.[difficulty];

  if (!questions || questions.length < 5) {
    return null;
  }

  const shuffledQuestions = [...questions].sort(
    () => Math.random() - 0.5
  );

  return shuffledQuestions.slice(0, 5);
};

// Naya interview start karna
export const startInterview = async (req, res) => {
  try {
    const { role, difficulty } = req.body;

    // Role aur difficulty check karna
    if (!role || !difficulty) {
      return res.status(400).json({
        success: false,
        message: "Role and difficulty are required"
      });
    }

    let questions;
    let questionSource = "Gemini AI";

    // Pehle Gemini se questions generate karna
    try {
      questions = await generateAIQuestions(role, difficulty);

      if (!Array.isArray(questions) || questions.length !== 5) {
        throw new Error("Invalid Gemini questions");
      }

    } catch (error) {
      console.log("Gemini failed. Using backup questions.");

      // Gemini fail hone par local questions use karna
      questions = getBackupQuestions(role, difficulty);
      questionSource = "Backup Questions";
    }

    // Questions available hain ya nahi
    if (!questions || questions.length !== 5) {
      return res.status(400).json({
        success: false,
        message: "Questions not available for this role and difficulty"
      });
    }

    // Interview MongoDB mein save karna
    const interview = await Interview.create({
      user: req.user.userId,
      role,
      difficulty,
      questions
    });

    res.status(201).json({
      success: true,
      message: "Interview started successfully",
      questionSource,
      interview
    });

  } catch (error) {
    console.error("Start Interview Error:", error);

    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Student ka answer submit karna
export const submitInterviewAnswer = async (req, res) => {
  try {
    const { interviewId, questionIndex, answer } = req.body;

    // Required data check karna
    if (
      !interviewId ||
      questionIndex === undefined ||
      typeof answer !== "string" ||
      !answer.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide all details"
      });
    }

    // Question index validate karna
    if (!Number.isInteger(questionIndex) || questionIndex < 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid question index"
      });
    }

    // Interview find karna
    const interview = await Interview.findOne({
      _id: interviewId,
      user: req.user.userId
    });

    if (!interview) {
      return res.status(404).json({
        success: false,
        message: "Interview not found"
      });
    }

    // Question find karna
    const question = interview.questions[questionIndex];

    console.log("Interview ID:", interviewId);
    console.log("Question Index:", questionIndex);
    console.log("Total Questions:", interview.questions.length);
    console.log("Selected Question:", question);
    console.log("Existing Answer:", question?.answer);

    // Question aur existing answer check karna
    if (!question || (question.answer || "").trim() !== "") {
      return res.status(400).json({
        success: false,
        message: "Invalid question or answer already submitted"
      });
    }

    let evaluation;

    // Gemini se answer evaluate karna
    try {
      evaluation = await evaluateInterviewAnswer(
        question.question,
        answer,
        interview.role
      );

      if (
        !evaluation ||
        typeof evaluation.score !== "number" ||
        typeof evaluation.feedback !== "string"
      ) {
        throw new Error("Invalid evaluation response");
      }

    } catch (error) {
      console.log("Gemini evaluation failed. Using basic evaluation.");

      // Gemini fail hone par basic scoring
      evaluation = {
        score: Math.min(10, Math.ceil(answer.trim().length / 30)),
        feedback: "Try to give a more detailed and clear answer."
      };
    }

    // Score ko 0 se 10 ke beech rakhna
    evaluation.score = Math.max(
      0,
      Math.min(10, evaluation.score)
    );

    // Answer aur feedback save karna
    question.answer = answer.trim();
    question.score = evaluation.score;
    question.feedback = evaluation.feedback;

    // Total score calculate karna
    interview.totalScore = interview.questions.reduce(
      (total, item) => total + (item.score || 0),
      0
    );

    // Check karna ki saare answers submit hue ya nahi
    const completed = interview.questions.every(
      (item) => (item.answer || "").trim() !== ""
    );

    if (completed) {
      interview.status = "completed";
    }

    await interview.save();

    res.status(200).json({
      success: true,
      message: "Answer submitted successfully",
      score: evaluation.score,
      feedback: evaluation.feedback,
      totalScore: interview.totalScore,
      completed
    });

  } catch (error) {
    console.error("Submit Interview Answer Error:", error);

    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

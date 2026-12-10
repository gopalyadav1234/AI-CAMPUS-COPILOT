
import Quiz from "../models/Quiz.js";
import QuizAttempt from "../models/QuizAttempt.js";

// Quiz ke questions fetch karna
export const getQuiz = async (req, res) => {
  try {
    // Frontend se subject, difficulty aur questions ki limit lena
    const { subject, difficulty, limit = 10 } = req.query;

    // Check karna ki subject aur difficulty mili hai ya nahi
    if (!subject || !difficulty) {
      return res.status(400).json({
        success: false,
        message: "Subject and difficulty are required"
      });
    }

    // MongoDB se random questions fetch karna
    const questions = await Quiz.aggregate([
      {
        // Selected subject aur difficulty ke questions find karna
        $match: {
          subject,
          difficulty
        }
      },
      {
        // Random questions select karna
        $sample: {
          size: Math.min(Math.max(Number(limit) || 10, 1), 50)
        }
      },
      {
        // Correct answer ko frontend se hide karna
        $project: {
          correctAnswer: 0
        }
      }
    ]);

    // Questions frontend ko bhejna
    res.status(200).json({
      success: true,
      totalQuestions: questions.length,
      data: questions
    });

  } catch (error) {
    // Error aane par message bhejna
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


// Quiz submit karke result calculate karna
export const submitQuiz = async (req, res) => {
  try {
    // Frontend se quiz ki details lena
    const { subject, difficulty, answers } = req.body;

    // Check karna ki required data mila hai ya nahi
    if (!subject || !difficulty || !Array.isArray(answers) || answers.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Please provide quiz answers"
      });
    }

    // Score ke liye variables banana
    let correctAnswers = 0;
    let wrongAnswers = 0;
    let score = 0;
    let totalMarks = 0;

    // Student ke har answer ko check karna
    for (const item of answers) {

      // Database se question find karna
      const question = await Quiz.findOne({
        _id: item.questionId,
        subject,
        difficulty
      });

      // Question nahi milne par error bhejna
      if (!question) {
        return res.status(400).json({
          success: false,
          message: "Invalid question found"
        });
      }

      // Question ke marks total mein add karna
      totalMarks += question.marks;

      // Student ka answer correct answer se compare karna
      if (item.selectedAnswer === question.correctAnswer) {

        // Sahi answer hone par count aur score badhana
        correctAnswers++;
        score += question.marks;

      } else {

        // Galat answer hone par count badhana
        wrongAnswers++;
      }
    }

    // Student ki percentage calculate karna
    const percentage = Number(
      ((score / totalMarks) * 100).toFixed(2)
    );

    // Student ka result MongoDB mein save karna
    const attempt = await QuizAttempt.create({
      user: req.user.userId,
      subject,
      difficulty,
      totalQuestions: answers.length,
      correctAnswers,
      wrongAnswers,
      score,
      totalMarks,
      percentage
    });

    // Final result frontend ko bhejna
    res.status(200).json({
      success: true,
      message: "Quiz submitted successfully",
      result: {
        totalQuestions: answers.length,
        correctAnswers,
        wrongAnswers,
        score,
        totalMarks,
        percentage
      },
      attemptId: attempt._id
    });

  } catch (error) {
    // Error aane par message bhejna
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

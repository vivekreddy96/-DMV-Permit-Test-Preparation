const express = require('express');
const { body, validationResult } = require('express-validator');
const pool = require('../config/db');
const { authRequired } = require('../middleware/auth');

const router = express.Router();
const PASS_THRESHOLD = 80;

router.get('/questions/:categoryId', authRequired, async (req, res) => {
  const categoryId = req.params.categoryId;

  try {
    const [questions] = await pool.query(
      `SELECT id, category_id, question_text, option_a, option_b, option_c, option_d
       FROM questions WHERE category_id = ? ORDER BY RAND()`,
      [categoryId]
    );

    if (questions.length === 0) {
      return res.status(404).json({ error: 'No questions found for this category' });
    }

    res.json(questions);
  } catch (err) {
    console.error('Questions fetch error:', err);
    res.status(500).json({ error: 'Failed to load questions' });
  }
});

router.post(
  '/submit',
  authRequired,
  [
    body('categoryId').isInt().withMessage('Category ID required'),
    body('answers').isArray({ min: 1 }).withMessage('Answers array required'),
    body('timeTakenSeconds').optional().isInt({ min: 0 }),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { categoryId, answers, timeTakenSeconds = 0 } = req.body;
    const userId = req.user.id;

    try {
      const questionIds = answers.map((a) => a.questionId);
      if (questionIds.length === 0) {
        return res.status(400).json({ error: 'No answers submitted' });
      }

      const placeholders = questionIds.map(() => '?').join(',');
      const [questions] = await pool.query(
        `SELECT id, correct_option, explanation, question_text,
                option_a, option_b, option_c, option_d
         FROM questions WHERE id IN (${placeholders})`,
        questionIds
      );

      const questionMap = {};
      questions.forEach((q) => {
        questionMap[q.id] = q;
      });

      let correctCount = 0;
      const reviewedAnswers = [];

      for (const ans of answers) {
        const q = questionMap[ans.questionId];
        if (!q) continue;

        const isCorrect = ans.selectedOption === q.correct_option;
        if (isCorrect) correctCount++;

        reviewedAnswers.push({
          questionId: q.id,
          questionText: q.question_text,
          optionA: q.option_a,
          optionB: q.option_b,
          optionC: q.option_c,
          optionD: q.option_d,
          selectedOption: ans.selectedOption,
          correctOption: q.correct_option,
          isCorrect,
          explanation: q.explanation,
        });
      }

      const total = reviewedAnswers.length;
      const score = total > 0 ? Math.round((correctCount / total) * 100 * 100) / 100 : 0;
      const passed = score >= PASS_THRESHOLD;

      const [attemptResult] = await pool.query(
        `INSERT INTO test_attempts
         (user_id, category_id, score, total_questions, correct_count, passed, time_taken_seconds)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [userId, categoryId, score, total, correctCount, passed ? 1 : 0, timeTakenSeconds]
      );

      const attemptId = attemptResult.insertId;

      for (const ans of reviewedAnswers) {
        await pool.query(
          `INSERT INTO test_answers (attempt_id, question_id, selected_option, is_correct)
           VALUES (?, ?, ?, ?)`,
          [attemptId, ans.questionId, ans.selectedOption, ans.isCorrect ? 1 : 0]
        );
      }

      res.json({
        attemptId,
        score,
        totalQuestions: total,
        correctCount,
        wrongCount: total - correctCount,
        passed,
        passThreshold: PASS_THRESHOLD,
        timeTakenSeconds,
        answers: reviewedAnswers,
      });
    } catch (err) {
      console.error('Submit error:', err);
      res.status(500).json({ error: 'Failed to submit test' });
    }
  }
);

router.get('/progress', authRequired, async (req, res) => {
  const userId = req.user.id;

  try {
    const [stats] = await pool.query(
      `SELECT
         COUNT(*) AS total_attempts,
         ROUND(AVG(score), 2) AS average_score,
         ROUND(MAX(score), 2) AS best_score,
         SUM(passed) AS tests_passed
       FROM test_attempts WHERE user_id = ?`,
      [userId]
    );

    const [recent] = await pool.query(
      `SELECT ta.id, ta.score, ta.total_questions, ta.correct_count,
              ta.passed, ta.time_taken_seconds, ta.completed_at,
              c.name AS category_name
       FROM test_attempts ta
       LEFT JOIN categories c ON c.id = ta.category_id
       WHERE ta.user_id = ?
       ORDER BY ta.completed_at DESC
       LIMIT 10`,
      [userId]
    );

    res.json({
      totalAttempts: stats[0].total_attempts || 0,
      averageScore: stats[0].average_score || 0,
      bestScore: stats[0].best_score || 0,
      testsPassed: stats[0].tests_passed || 0,
      recentAttempts: recent,
    });
  } catch (err) {
    console.error('Progress error:', err);
    res.status(500).json({ error: 'Failed to load progress' });
  }
});

router.get('/review/:attemptId', authRequired, async (req, res) => {
  const { attemptId } = req.params;
  const userId = req.user.id;

  try {
    const [attempts] = await pool.query(
      `SELECT ta.*, c.name AS category_name
       FROM test_attempts ta
       LEFT JOIN categories c ON c.id = ta.category_id
       WHERE ta.id = ? AND ta.user_id = ?`,
      [attemptId, userId]
    );

    if (attempts.length === 0) {
      return res.status(404).json({ error: 'Test attempt not found' });
    }

    const attempt = attempts[0];

    const [answers] = await pool.query(
      `SELECT tans.selected_option, tans.is_correct,
              q.question_text, q.option_a, q.option_b, q.option_c, q.option_d,
              q.correct_option, q.explanation
       FROM test_answers tans
       JOIN questions q ON q.id = tans.question_id
       WHERE tans.attempt_id = ?
       ORDER BY tans.id`,
      [attemptId]
    );

    const wrongAnswers = answers.filter((a) => !a.is_correct);

    res.json({
      attempt: {
        id: attempt.id,
        score: attempt.score,
        totalQuestions: attempt.total_questions,
        correctCount: attempt.correct_count,
        passed: !!attempt.passed,
        timeTakenSeconds: attempt.time_taken_seconds,
        completedAt: attempt.completed_at,
        categoryName: attempt.category_name,
      },
      allAnswers: answers,
      wrongAnswers,
    });
  } catch (err) {
    console.error('Review error:', err);
    res.status(500).json({ error: 'Failed to load review' });
  }
});

module.exports = router;

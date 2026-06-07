const express = require('express');
const { body, validationResult } = require('express-validator');
const pool = require('../config/db');
const { authRequired, adminRequired } = require('../middleware/auth');

const router = express.Router();

router.use(authRequired, adminRequired);

router.get('/questions', async (req, res) => {
  try {
    const [questions] = await pool.query(`
      SELECT q.*, c.name AS category_name
      FROM questions q
      JOIN categories c ON c.id = q.category_id
      ORDER BY c.name, q.id
    `);
    res.json(questions);
  } catch (err) {
    res.status(500).json({ error: 'Failed to load questions' });
  }
});

router.get('/categories', async (req, res) => {
  try {
    const [categories] = await pool.query('SELECT * FROM categories ORDER BY name');
    res.json(categories);
  } catch (err) {
    res.status(500).json({ error: 'Failed to load categories' });
  }
});

const questionValidation = [
  body('categoryId').isInt().withMessage('Category required'),
  body('questionText').trim().notEmpty().withMessage('Question text required'),
  body('optionA').trim().notEmpty(),
  body('optionB').trim().notEmpty(),
  body('optionC').trim().notEmpty(),
  body('optionD').trim().notEmpty(),
  body('correctOption').isIn(['A', 'B', 'C', 'D']).withMessage('Correct option must be A, B, C, or D'),
  body('explanation').optional().trim(),
];

router.post('/questions', questionValidation, async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { categoryId, questionText, optionA, optionB, optionC, optionD, correctOption, explanation } = req.body;

  try {
    const [result] = await pool.query(
      `INSERT INTO questions
       (category_id, question_text, option_a, option_b, option_c, option_d, correct_option, explanation)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [categoryId, questionText, optionA, optionB, optionC, optionD, correctOption, explanation || null]
    );

    res.status(201).json({ id: result.insertId, message: 'Question added' });
  } catch (err) {
    console.error('Add question error:', err);
    res.status(500).json({ error: 'Failed to add question' });
  }
});

router.put('/questions/:id', questionValidation, async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { id } = req.params;
  const { categoryId, questionText, optionA, optionB, optionC, optionD, correctOption, explanation } = req.body;

  try {
    const [result] = await pool.query(
      `UPDATE questions SET
         category_id = ?, question_text = ?, option_a = ?, option_b = ?,
         option_c = ?, option_d = ?, correct_option = ?, explanation = ?
       WHERE id = ?`,
      [categoryId, questionText, optionA, optionB, optionC, optionD, correctOption, explanation || null, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Question not found' });
    }

    res.json({ message: 'Question updated' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update question' });
  }
});

router.delete('/questions/:id', async (req, res) => {
  try {
    const [result] = await pool.query('DELETE FROM questions WHERE id = ?', [req.params.id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Question not found' });
    }
    res.json({ message: 'Question deleted' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete question' });
  }
});

module.exports = router;

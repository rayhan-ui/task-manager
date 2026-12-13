const express = require('express');
const { protect } = require('../middleware/authMiddleware');
const {
  createBoard,
  getMyBoards,
  deleteBoard,
} = require('../controllers/boardController');

const router = express.Router();

router.use(protect);

router.post('/', createBoard);
router.get('/', getMyBoards);
router.delete('/:id', deleteBoard);

module.exports = router;
const express = require('express');
const { protect } = require('../middleware/authMiddleware');
const {
  createList,
  getListsByBoard,
  deleteList,
} = require('../controllers/listController');

const router = express.Router({ mergeParams: true });

router.use(protect);

router.post('/', createList);
router.get('/', getListsByBoard);
router.delete('/:id', deleteList);

module.exports = router;
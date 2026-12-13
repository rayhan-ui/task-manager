const express = require('express');
const { protect } = require('../middleware/authMiddleware');
const {
  createCard,
  getCardsByList,
  updateCard,
  moveCard,
  deleteCard,
} = require('../controllers/cardController');

const router = express.Router({ mergeParams: true });

router.use(protect);

router.post('/', createCard);
router.get('/', getCardsByList);
router.put('/:id', updateCard);
router.patch('/:id/move', moveCard);
router.delete('/:id', deleteCard);

module.exports = router;
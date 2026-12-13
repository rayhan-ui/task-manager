const Board = require('../models/Board');
const List = require('../models/List');
const Card = require('../models/Card');

const verifyListOwnership = async (listId, userId) => {
  const list = await List.findById(listId);
  if (!list) {
    return { errorStatus: 404, message: 'list not found' };
  }

  const board = await Board.findOne({
    _id: list.board,
    owner: userId,
  });

  if (!board) {
    return { errorStatus: 404, message: 'list not found' };
  }

  return { list, board };
};

// POST /api/lists/:listId/cards
const createCard = async (req, res, next) => {
  try {
    const { title, description } = req.body;

    if (!title || typeof title !== 'string' || !title.trim()) {
      return res.status(400).json({
        success: false,
        message: 'card title is required',
      });
    }

    const result = await verifyListOwnership(req.params.listId, req.user._id);
    if (result.errorStatus) {
      return res.status(result.errorStatus).json({
        success: false,
        message: result.message,
      });
    }

    const cardData = {
      title: title.trim(),
      list: result.list._id,
      user: req.user._id,
    };

    if (description !== undefined && description !== null) {
      if (typeof description !== 'string') {
        return res.status(400).json({
          success: false,
          message: 'description must be a string',
        });
      }
      cardData.description = description.trim();
    }

    const card = await Card.create(cardData);

    return res.status(201).json({
      success: true,
      data: card,
    });
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(404).json({
        success: false,
        message: 'list not found',
      });
    }
    next(error);
  }
};

// GET /api/lists/:listId/cards
const getCardsByList = async (req, res, next) => {
  try {
    const result = await verifyListOwnership(req.params.listId, req.user._id);
    if (result.errorStatus) {
      return res.status(result.errorStatus).json({
        success: false,
        message: result.message,
      });
    }

    const cards = await Card.find({ list: result.list._id }).sort({
      createdAt: -1,
    });

    return res.status(200).json({
      success: true,
      count: cards.length,
      data: cards,
    });
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(404).json({
        success: false,
        message: 'list not found',
      });
    }
    next(error);
  }
};

// PUT /api/cards/:id
const updateCard = async (req, res, next) => {
  try {
    const { title, description } = req.body;
    const update = {};

    if (title !== undefined) {
      if (typeof title !== 'string' || !title.trim()) {
        return res.status(400).json({
          success: false,
          message: 'card title cannot be empty',
        });
      }
      update.title = title.trim();
    }

    if (description !== undefined) {
      if (typeof description !== 'string') {
        return res.status(400).json({
          success: false,
          message: 'description must be a string',
        });
      }
      update.description = description.trim();
    }

    if (Object.keys(update).length === 0) {
      return res.status(400).json({
        success: false,
        message: 'provide title or description to update',
      });
    }

    const card = await Card.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      { $set: update },
      { new: true, runValidators: true }
    );

    if (!card) {
      return res.status(404).json({
        success: false,
        message: 'card not found',
      });
    }

    return res.status(200).json({
      success: true,
      data: card,
    });
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(404).json({
        success: false,
        message: 'card not found',
      });
    }
    if (error.name === 'ValidationError') {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }
    next(error);
  }
};

// PATCH /api/cards/:id/move
const moveCard = async (req, res, next) => {
  try {
    const { targetListId, order } = req.body;

    if (!targetListId) {
      return res.status(400).json({
        success: false,
        message: 'targetListId is required',
      });
    }

    const card = await Card.findOne({ _id: req.params.id, user: req.user._id });
    if (!card) {
      return res.status(404).json({
        success: false,
        message: 'card not found',
      });
    }

    const [sourceList, targetList] = await Promise.all([
      List.findById(card.list),
      List.findById(targetListId),
    ]);

    if (!sourceList || !targetList) {
      return res.status(404).json({
        success: false,
        message: 'list not found',
      });
    }

    if (sourceList.board.toString() !== targetList.board.toString()) {
      return res.status(400).json({
        success: false,
        message: 'cannot move card to a list in a different board',
      });
    }

    card.list = targetList._id;
    if (typeof order === 'number') {
      card.order = order;
    }

    await card.save();

    return res.status(200).json({
      success: true,
      data: card,
    });
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(404).json({
        success: false,
        message: 'resource not found',
      });
    }
    next(error);
  }
};

// DELETE /api/cards/:id
const deleteCard = async (req, res, next) => {
  try {
    const card = await Card.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!card) {
      return res.status(404).json({
        success: false,
        message: 'card not found',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'card deleted successfully',
      data: { id: card._id },
    });
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(404).json({
        success: false,
        message: 'card not found',
      });
    }
    next(error);
  }
};

module.exports = {
  createCard,
  getCardsByList,
  updateCard,
  moveCard,
  deleteCard,
};
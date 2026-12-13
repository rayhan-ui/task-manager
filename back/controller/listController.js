const List = require('../models/List');
const Card = require('../models/Card');
const { verifyBoardOwnership } = require('./boardController');

// POST /api/boards/:boardId/lists
const createList = async (req, res, next) => {
  try {
    const { title } = req.body;

    if (!title || typeof title !== 'string' || !title.trim()) {
      return res.status(400).json({
        success: false,
        message: 'list title is required',
      });
    }

    const board = await verifyBoardOwnership(req.params.boardId, req.user._id);
    if (!board) {
      return res.status(404).json({
        success: false,
        message: 'board not found',
      });
    }

    const order = await List.countDocuments({ board: board._id });

    const list = await List.create({
      title: title.trim(),
      board: board._id,
      order,
    });

    return res.status(201).json({
      success: true,
      data: list,
    });
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(404).json({
        success: false,
        message: 'board not found',
      });
    }
    next(error);
  }
};

// GET /api/boards/:boardId/lists
const getListsByBoard = async (req, res, next) => {
  try {
    const board = await verifyBoardOwnership(req.params.boardId, req.user._id);
    if (!board) {
      return res.status(404).json({
        success: false,
        message: 'board not found',
      });
    }

    const lists = await List.find({ board: board._id }).sort({ order: 1 });

    return res.status(200).json({
      success: true,
      count: lists.length,
      data: lists,
    });
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(404).json({
        success: false,
        message: 'board not found',
      });
    }
    next(error);
  }
};

// DELETE /api/lists/:id
const deleteList = async (req, res, next) => {
  try {
    const list = await List.findById(req.params.id);
    if (!list) {
      return res.status(404).json({
        success: false,
        message: 'list not found',
      });
    }

    const board = await verifyBoardOwnership(list.board, req.user._id);
    if (!board) {
      return res.status(404).json({
        success: false,
        message: 'list not found',
      });
    }

    // আগে ওই list-এর সব card মুছে তারপর list মোছা হচ্ছে
    await Card.deleteMany({ list: list._id });
    await List.findByIdAndDelete(list._id);

    return res.status(200).json({
      success: true,
      message: 'list deleted successfully',
      data: { id: list._id },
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

module.exports = {
  createList,
  getListsByBoard,
  deleteList,
};
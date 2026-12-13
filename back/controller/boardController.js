const Board = require('../models/Board');
const List = require('../models/List');
const Card = require('../models/Card');

const verifyBoardOwnership = async (boardId, userId) => {
  const board = await Board.findOne({
    _id: boardId,
    user: userId,
  });

  if (!board) {
    return null;
  }

  return board;
};

// POST /api/boards
const createBoard = async (req, res, next) => {
  try {
    const { name } = req.body;

    if (!name || typeof name !== 'string' || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: 'board name is required',
      });
    }

    const board = await Board.create({
      name: name.trim(),
      user: req.user._id,
    });

    return res.status(201).json({
      success: true,
      data: board,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/boards
const getMyBoards = async (req, res, next) => {
  try {
    const boards = await Board.find({ user: req.user._id }).sort({
      createdAt: -1,
    });

    return res.status(200).json({
      success: true,
      count: boards.length,
      data: boards,
    });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/boards/:id
const deleteBoard = async (req, res, next) => {
  try {
    const board = await Board.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!board) {
      return res.status(404).json({
        success: false,
        message: 'board not found',
      });
    }

    const lists = await List.find({ board: board._id }).select('_id');
    const listIds = lists.map((item) => item._id);

    await Card.deleteMany({ list: { $in: listIds } });
    await List.deleteMany({ board: board._id });
    await Board.findByIdAndDelete(board._id);

    return res.status(200).json({
      success: true,
      message: 'board deleted successfully',
      data: { id: board._id },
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

module.exports = {
  verifyBoardOwnership,
  createBoard,
  getMyBoards,
  deleteBoard,
};
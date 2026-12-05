import express from "express"
import {protect} from '../middleware/authMiddleware'

import{
    createBoard,
    getMyBoards,
    deleteBoard
} from '../controller/boardController'

const route = express.Router()

router.use(protect)

router.post('/', createBoard)
router.get('/', getMyBoards)
router.delete('/', deleteBoard)

export default router
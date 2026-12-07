const Board = require('../model/board')
const List = require('../model/list')

const createList = async(req, res, next) =>{
    try{
        const {name} = req.body
        if(!name || typeof name !== "string" || !name.trim()){
            return res.status(400).json({
                success: false,
                message:"list name is required"
            })
        }
        const board = await Board.findOne({
            _id: req.params.boardId,
            user: req.user._id
        })

        if(!board){
            return res.status(404).json({
                success: false,
                message: "board not found"
            })
        }

        const list = await List.create({
            name: name.trim(),
            board: board._id
        })

        return res.status(201).json({
            success: true,
            data: list
        })
    }catch(err){
        if(err.name === "CastError"){
            return res.status(404).json({
                success: false,
                message: "board not found"
            })
        }
        next(err)
    }
}

module.exports = {createList}
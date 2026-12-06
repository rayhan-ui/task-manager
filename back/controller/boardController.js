const Board  = require ('../model/board')

const createBoard = async(req, res, next) =>{
    try{
        const {name} = req.body
        if (!name || typeof name !== "string" || !name.trim()){
            return res.status(400).json({
                success: false,
                message: "board name is required"
            })
        }
        
        const board = await Board.create({
            name: name.trim(),
            user: req.user._id
        })

        return res.status(201).json({
            success: true,
            data: board
        })
    }catch(err){
        next(err)
    }
}

const getMyBoards = async(req, res, next) =>{
    try{
        const boards = await Board.find({user: req.user._id}).sort({createdAt: -1})
        return res.status(200).json({
            success: true, 
            count: boards.length,
            data: boards
        })
    }catch(err){
        next(err)
    }
}

const deleteBoard = async(req, res, next) => {
    try{
        const board = await Board.findOneAndDelete({
            _id: req.params.id,
            user: req.user._id
        })
        if(!board){
            return res.status(404).json({
                success: false,
                message:"board not found"
            })
        }
        return res.status(200).json({
            success: true,
            message: "board deleted successfully",
            data:{id: board._id}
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

module.exports = {createBoard, getMyBoards, deleteBoard}
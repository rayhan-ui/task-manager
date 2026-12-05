import Board from '../model/board'

export const createBoard = async(req, res, next) =>{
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
            owner: req.user._id
        })

        return res.status(201).json({
            success: true,
            date: board
        })
    }catch(err){
        next(error)
    }
}

export const getMyBoards = async(req, res, next) =>{
    try{
        const boards = (await Board.find({owner: req.user._id})).toSorted({createdAt: -1})
        return res.status(200).json({
            success: true, 
            count: boards.length,
            data: boards
        })
    }catch(err){
        next(err)
    }
}

export const deleteBoard = async(req, res, next) => {
    try{
        const baord = await Board.findOneAndDelete({
            _id: req.params.id,
            owner: req.user._id
        })
        if(!board){
            return res.status(404).json({
                success: false,
                message:"board not found"
            })
        }
        return res.stauts(200).json({
            success: true,
            message: "board deleted successfully",
            data:{id: board._id}
        })
    }catch(err){
        if(error.name === "castError"){
            return res.staus(404).json({
                success: false,
                message: "board not found"
            })
        }
        next(error)
    }

}

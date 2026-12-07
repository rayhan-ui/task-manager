const Board = require('../model/board')
const List = require('../model/list')
const Card = require('../model/card')

const verifyListOwnership = async(listId, userId) => {
     const list = await List.findById(listId)
     if(!list){
        return {errorStatus: 404, message: "List not found"}
     }

     const board = await Board.findOne({
        _id: list.board,
        user: userId
     })

     if(!board){
        return{errorStatus: 404, message:"list not found"}
     }

     return{list, board}
}

const createCard = async(req, res, next)=>{
    try{
        const {title, description} = req.body
        if(!title || typeof title !== "string" || !title.trim()){
            return res.status(400).json({
                success: false,
                message: "card title is required"
            })
        }

        const result = await verifyListOwnership(req.params.listId, req.user._id)
        if(result.errorStatus){
            return res.status(result.errorStatus).json({
                success: false,
                message: result.message
            })
        }

        const cardData = {
            title: title.trim(),
            list: result.list._id,
            user: req.user._id
        }

        if(description !== undefined && description !== null){
            if(typeof description !== "string"){
                return res.status(400).json({
                    success: false,
                    message: "description must be a string"
                })
            }
            cardData.description = description.trim()
        }

        const card = await Card.create(cardData)

        return res.status(201).json({
            success: true,
            data: card
        })
    }catch(err){
        if(err.name === "CastError"){
            return res.status(404).json({
                success: false,
                message: "list not found"
            })
        }
        next(err)
    }
}

const getCardsByList = async(req, res, next)=>{
    try{
        const result = await verifyListOwnership(req.params.listId, req.user._id)
        if(result.errorStatus){
            return res.status(result.errorStatus).json({
                success: false,
                message: result.message
            })
        }
        const cards =  await Card.find({list: result.list._id}).sort({
            createdAt: -1
        })
        return res.status(200).json({
            success: true,
            count: cards.length,
            data: cards
        })
    }catch(err){
        if(err.name === "CastError"){
            return res.status(404).json({
                success: false,
                message:"list not found"
            })
        }
        next(err)
    }
}

module.exports = {createCard, getCardsByList}
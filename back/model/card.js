const mongoose = require('mongoose')
const CardSchema = new mongoose.Schema({
    list:{
        type: mongoose.Schema.Types.ObjectId,
        ref:'List',
        required: true
    },
    title:{
        type: String, 
        required: true
    },
    description:{
        type: String,
        default: ""
    }
},{timestamps: true})
const Card = mongoose.model('Card', CardSchema)
module.exports = Card
const mongoose = require('mongoose')

const listSchema = new mongoose.Schema({
    board:{
        type: mongoose.Schema.Types.ObjectId, 
        ref: 'Board',
        required: true
    },
    title:{
        type: String, 
        required: true
    },
    order:{
        type: Number,
        default: 0
    }
},{timestamps: true})
const List = mongoose.model('List', listSchema)

module.exports = List
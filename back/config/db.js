const mongoose = require('mongoose')
const connectDB = async() => {
    try{
        const conn = await mongoose.connect(process.env.MONGO_URI)
        console.log("mongo connected")
    }catch(err){
        console.error(`error:${err.message}`)
    }
}

module.exports = connectDB
const jwt = require('jsonwebtoken')
const {User} = require('../model/model')
const protect = async(req, res, next) => {
    let token

    if(req.headers.authorization && req.headers.authorization.startsWith('Bearer')){
        try{
            token = req.headers.authorization.split(' ')[1]
            const decoded = jwt.verify(token, process.env.JWT_SECRET)
            req.user = await User.findById(decoded.id).select('-password')
            if(!req.user){
                return res.status(401).json({message: 'user not found'})
            }
            return next()
        }catch(err){
            return res.status(401).json({message:'not authorized, token failed'})
        }
    }
    return res.status(401).json({message:"not authorized, no token"})
}

module.exports = {protect}
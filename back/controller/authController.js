const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const {User} = require('../model/model')

const generateToken = (id) =>{
    return jwt.sign({id}, process.env.JWT_SECRET,{expiresIn: '7d'})
}

const registerUser = async(req, res) => {
    try{
        const{name, email, password} = req.body
        if(!name || !email || !password){
            return res.status(400).json({message: 'please provide all fields'})
        }
        const userExists = await User.findOne({email})
        if(userExists){
            return res.status(400).json({message:'User already exists'})
        }
        const salt = await bcrypt.genSalt(10)
        const hashedPassword = await bcrypt.hash(password, salt)

        const user = await User.create({
            name,
            email,
            password: hashedPassword
        })

        res.status(201).json({
            _id: user._id,
            name: user.name,
            email: user.email,
            token: generateToken(user._id)
        })
    }catch(err){
        res.status(500).json({message: err.message})
    }
}

const loginUser = async(req, res) =>{
    try{
        const {email, password} = req.body

        const user = await User.findOne({email})
        if(user&& (await bcrypt.compare(password, user.password))){
            return res.json({
                _id: user._id,
                name: user.name,
                email: user.email,
                token: generateToken(user._id),
            })
        }
        res.status(401).json({message:'invalid email or password'})
    }catch(err){
        res.status(500).json({message: err.message})
    }
}

const getMe = async(req, res) =>{
    res.json(req.user)
}

module.exports = {registerUser, loginUser, getMe}
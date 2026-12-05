const express = require('express')
const dotenv = require('dotenv')
const cors = require('cors')
const connectDB = require('./config/db')

dotenv.config()
connectDB()

const app = express()

app.use(cors())
app.use(express.json())

app.use('/api/auth', require('./routes/authRoutes')) 

app.get('/', (req, res) => {
    res.send('task manager api is running')
})

const port = process.env.PORT || 5000
app.listen(port, () => console.log(`server running on port ${port}`))
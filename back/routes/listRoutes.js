const express = require('express')
const {protect} = require('../middleware/authMiddleware')
const {createList} = require('../controller/listController')

const router = express.Router({mergeParams: true})

router.use(protect)

router.post("/", createList)

module.exports = router
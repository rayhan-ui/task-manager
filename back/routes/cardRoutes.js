const express = require('express')
const {protect} = require ('../middleware/authMiddleware')
const {createCard, getCardsByList} = require('../controller/cardController')

const router = express.Router({
    mergeParams: true
})

router.use(protect)

router.post("/", createCard)
router.get("/", getCardsByList)

module.exports = router

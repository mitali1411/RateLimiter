import express from 'express';
const {rateLimiter} = require('../middleware/rateLimitMiddleware')
const {getData} = require('../controller/dataController')
const router = express.Router();

router.get('/data', rateLimiter, getData)

module.exports = router;
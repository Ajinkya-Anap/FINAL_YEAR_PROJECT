const express = require('express');
const router = express.Router();
const { getCandidates, addCandidate } = require('../controllers/candidateController');
const { protect, admin } = require('../middleware/authMiddleware');

router.route('/')
    .get(getCandidates)
    .post(protect, admin, addCandidate);

module.exports = router;

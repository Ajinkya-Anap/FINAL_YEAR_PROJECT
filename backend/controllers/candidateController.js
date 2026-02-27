const CandidateProfile = require('../models/CandidateProfile');
const User = require('../models/User');

// @desc    Get all candidates
// @route   GET /api/candidates
// @access  Public
const getCandidates = async (req, res) => {
    try {
        const candidates = await CandidateProfile.find().populate('user', 'name');
        res.json(candidates);
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Add a candidate (Admin only)
// @route   POST /api/candidates
// @access  Private/Admin
const addCandidate = async (req, res) => {
    const { userId, party, description, blockchainId } = req.body;

    try {
        const user = await User.findById(userId);

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        if (user.role !== 'Candidate') {
            return res.status(400).json({ message: 'User is not marked with Candidate role' });
        }

        const candidateExists = await CandidateProfile.findOne({ user: userId });

        if (candidateExists) {
            return res.status(400).json({ message: 'Candidate profile already exists for this user' });
        }

        const candidate = await CandidateProfile.create({
            user: userId,
            party,
            description,
            blockchainId
        });

        res.status(201).json(candidate);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};

module.exports = {
    getCandidates,
    addCandidate
};

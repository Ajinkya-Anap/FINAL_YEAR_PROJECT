const mongoose = require('mongoose');

const candidateProfileSchema = mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            required: true,
            ref: 'User',
        },
        party: {
            type: String,
            required: [true, 'Please add a party name'],
        },
        description: {
            type: String,
            required: [true, 'Please add a description/manifesto'],
        },
        blockchainId: {
            type: Number,
            required: true,
            unique: true,
        }
    },
    {
        timestamps: true,
    }
);

module.exports = mongoose.model('CandidateProfile', candidateProfileSchema);

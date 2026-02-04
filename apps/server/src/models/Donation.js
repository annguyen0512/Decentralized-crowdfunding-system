const mongoose = require('mongoose');

const donationSchema = new mongoose.Schema({
    campaignId: { 
        type: Number, 
        required: true, 
        index: true 
    },
    donor: { 
        type: String, 
        required: true, 
        lowercase: true 
    },
    amount: { 
        type: String, 
        required: true 
    },
    transactionHash: { 
        type: String, 
        unique: true, 
        required: true 
    },
    timestamp: { 
        type: Date, 
        default: Date.now 
    }
}, { 
    timestamps: true
});

module.exports = mongoose.model('Donation', donationSchema);
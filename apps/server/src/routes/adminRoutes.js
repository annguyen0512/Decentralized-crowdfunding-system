const express = require('express');
const router = express.Router();
const Campaign = require('../models/Campaign');
const Donation = require('../models/Donation');


const adminAuth = (req, res, next) => {
    const adminWallet = process.env.ADMIN_WALLET_ADDRESS.toLowerCase();
    const userWallet = req.headers['x-user-wallet']?.toLowerCase();
    
    if (userWallet !== adminWallet) {
        return res.status(403).json({ message: "Access denied. Admins only." });
    }
    next();
};

// Update Campaign Status
router.patch('/campaigns/:id/status', adminAuth, async (req, res) => {
    try {
        const { status } = req.body; // 1: Pending, 2: Active, 3: Success, 4: Ended, 5: Cancelled
        const updated = await Campaign.findOneAndUpdate(
            { campaignId: req.params.id },
            { status },
            { new: true }
        );
        res.status(200).json(updated);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get all system donations with details
router.get('/all-donations', adminAuth, async (req, res) => {
    try {
        const donations = await Donation.find()
            .sort({ timestamp: -1 })
            .lean();
            
        const detailedDonations = await Promise.all(donations.map(async (d) => {
            const campaign = await Campaign.findOne({ campaignId: d.campaignId }).select('title');
            return { ...d, campaignTitle: campaign?.title || "Unknown" };
        }));
        
        res.status(200).json(detailedDonations);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});


module.exports = router;
const express = require('express');
const router = express.Router();
const Donation = require('../models/Donation');
const Campaign = require('../models/Campaign');

// Get donation history of a user
router.get('/:address/donations', async (req, res) => {
    try {
        const address = req.params.address.toLowerCase();

        const myDonations = await Donation.aggregate([
            { $match: { donor: address } },

            {
                $lookup: {
                    from: 'campaigns',         
                    localField: 'campaignId',    
                    foreignField: 'campaignId', 
                    as: 'campaignData'           
                }
            },

            { $unwind: '$campaignData' },

            {
                $project: {
                    _id: 1,
                    amount: 1,
                    campaignId: 1,
                    transactionHash: 1,
                    timestamp: 1,
                    campaignTitle: '$campaignData.title', 
                    campaignImage: '$campaignData.image'  
                }
            },

            { $sort: { timestamp: -1 } }
        ]);

        res.status(200).json(myDonations);
    } catch (error) {
        res.status(500).json({ message: "Error", error: error.message });
    }
});

// Get own campaigns
router.get('/:address/my-campaigns', async (req, res) => {
    try {
        const address = req.params.address.toLowerCase();
        const myCampaigns = await Campaign.find({ owner: address }).sort({ createdAt: -1 });
        res.status(200).json(myCampaigns);
    } catch (error) {
        res.status(500).json({ message: "Lỗi lấy chiến dịch của bạn", error });
    }
});

module.exports = router;
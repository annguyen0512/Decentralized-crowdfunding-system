const express = require('express');
const router = express.Router();
const Campaign = require('../models/Campaign');
const Donation = require('../models/Donation');
const Refund = require('../models/Refund');

// Get list of campaigns
router.get('/', async (req, res) => {
    try {
        const { status, owner } = req.query;
        let query = {};
        if (status) query.status = status;
        if (owner) query.owner = owner.toLowerCase();

        const campaigns = await Campaign.find(query).sort({ createdAt: -1 });
        res.status(200).json(campaigns);
    } catch (error) {
        res.status(500).json({ message: "Lỗi lấy danh sách chiến dịch", error });
    }
});

// Search campaigns with filters
router.get('/search', async (req, res) => {
    try {
        const { status, owner, search } = req.query;
        let filter = {};

        if (status !== undefined && status !== "") {
            filter.status = Number(status);
        }

        if (owner) {
            filter.owner = owner.toLowerCase();
        }

        if (search) {
            filter.title = { 
                $regex: String(search).trim(), 
                $options: 'i' 
            };
        }

        const campaigns = await Campaign.find(filter).sort({ createdAt: -1 });
        
        res.status(200).json({
            success: true,
            count: campaigns.length,
            data: campaigns
        });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Get campaign details along with donation and refund history
router.get('/:id', async (req, res) => {
    try {
        const campaignId = req.params.id;
        
        const [campaign, donations, refunds] = await Promise.all([
            Campaign.findOne({ campaignId }),
            Donation.find({ campaignId }).sort({ timestamp: -1 }),
            Refund.find({ campaignId }).sort({ timestamp: -1 })
        ]);

        if (!campaign) return res.status(404).json({ message: "Không tìm thấy chiến dịch" });

        res.status(200).json({
            ...campaign._doc,
            donationHistory: donations,
            refundHistory: refunds
        });
    } catch (error) {
        res.status(500).json({ message: "Lỗi lấy chi tiết chiến dịch", error });
    }
});

module.exports = router;
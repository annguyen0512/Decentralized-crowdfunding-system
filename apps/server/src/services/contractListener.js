const { ethers } = require('ethers');
const Campaign = require('../models/Campaign');
const Donation = require('../models/Donation');
const Refund = require('../models/Refund');
const ABI = require('../config/abi.json');

const startListener = async () => {
    const provider = new ethers.WebSocketProvider(process.env.INFURA_WSS);
    const contract = new ethers.Contract(process.env.CONTRACT_ADDRESS, ABI, provider);

    console.log("\nSTART LISTENER...");

    // Handle Event CampaignCreated
    contract.on("CampaignCreated", async (id, owner, title, image, type, deadline, target) => {
        try {
            await Campaign.create({
                campaignId: Number(id),
                owner, title, image,
                status: 0,
                deadline: Number(deadline),
                amountCollected: "0",
                target: target.toString()
            });
            console.log(`Campaign #${id}: created with title: ${title},owner: ${owner},image: ${image},type: ${type},deadline: ${deadline},target: ${target}.`);
        } catch (e) { console.error(`Campaign #${id} sync Error:`, e); }
    });

    // Handle Event DonationReceived
    contract.on("DonationReceived", async (id, donor, amount, event) => {
        try {
        //Record Donation
        await Donation.create({
            campaignId: Number(id),
            donor: donor,
            amount: amount.toString(),
            transactionHash: event.log.transactionHash // Get hash transaction
        });

        //Update Campaign's amountCollected
        const campaign = await Campaign.findOne({ campaignId: Number(id) });
        if (campaign) {
            const newAmount = BigInt(campaign.amountCollected) + BigInt(amount);
            campaign.amountCollected = newAmount.toString();
            await campaign.save();
        }
        
        console.log(`Campaign #${id}: Receive donation amount: ${ethers.formatEther(amount)} ETH from donor: ${donor}.`);
    } catch (e) {
        console.error(`Campaign #${id} sync Error:`, e);
    }
    });

    // Handle Event CampaignStatusChanged
    contract.on("CampaignStatusChanged", async (id, status) => {
        try {
            await Campaign.findOneAndUpdate({ campaignId: Number(id) }, { status: Number(status) });
            console.log(`Campaign #${id}: Status updated to status:${status}.`);
        } catch (e) { console.error(`Campaign #${id} updated Error:`, e); }
    });

    // Handle Event FundsWithdrawn
    contract.on("FundsWithdrawn", async (id, receiver, amount) => {
    console.log(`🏦 Payout detected for Campaign #${id}`);
    
    try {
        const campaign = await Campaign.findOne({ campaignId: Number(id) });
        if (campaign) {
            // 1. Cập nhật số tiền đã rút
            const currentWithdrawn = BigInt(campaign.amountWithdrawn || "0");
            const totalWithdrawn = currentWithdrawn + BigInt(amount);
            
            // 2. Cập nhật status sang 3 (Ended)
            campaign.amountWithdrawn = totalWithdrawn.toString();
            campaign.status = 3; 

            await campaign.save();
            console.log(`✅ Campaign #${id} updated: Status=3, Withdrawn=${ethers.formatEther(amount)} ETH`);
        }
    } catch (e) {
        console.error("❌ Error processing FundsWithdrawn:", e);
    }
    });

    // Handle Event RefundClaimed
    contract.on("RefundClaimed", async (id, donor, amount, event) => {
    console.log(`↩️ Refund Claimed for Campaign #${id} by ${donor}`);
    
    try {
        // 1. Tạo lịch sử hoàn tiền
        await Refund.create({
            campaignId: Number(id),
            donor: donor,
            amount: amount.toString(),
            transactionHash: event.log.transactionHash
        });

        // 2. Cập nhật lại số tiền hiện có của Campaign trong DB
        const campaign = await Campaign.findOne({ campaignId: Number(id) });
        if (campaign) {
            const currentAmount = BigInt(campaign.amountCollected);
            const refundAmount = BigInt(amount);
            
            // Trừ số tiền đã refund khỏi tổng số tiền quyên góp được hiển thị
            const updatedAmount = currentAmount - refundAmount;
            campaign.amountCollected = updatedAmount.toString();
            
            await campaign.save();
            console.log(`✅ Updated Campaign #${id}: amountCollected decreased by ${ethers.formatEther(amount)} ETH`);
        }
    } catch (e) {
        console.error("❌ Error processing Refund event:", e);
    }
    });

    // Reconnection
    provider.websocket.on("close", () => {
        console.log("Connection lost. Reconnecting in 5s...");
        setTimeout(startListener, 5000);
    });
};

module.exports = { startListener };
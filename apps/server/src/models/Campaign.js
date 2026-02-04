const mongoose = require('mongoose');

const campaignSchema = new mongoose.Schema({
  campaignId: { type: Number, unique: true },
  owner: String,
  title: { type: String, index: true },
  image: String,
  amountCollected: { type: String, default: "0" },
  amountWithdrawn: { type: String, default: "0" },
  deadline: { type: Number, required: true },
  status: { type: Number, default: 0 }
},{ timestamps: true });

module.exports = mongoose.model('Campaign', campaignSchema);
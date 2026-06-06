import mongoose from 'mongoose';

const OverviewStatSchema = new mongoose.Schema({
  id: { 
    type: String, 
    required: true, 
    unique: true,
    enum: ['spend', 'impressions', 'clicks', 'engagement'] 
  },
  title: { type: String, required: true },
  value: { type: Number, required: true }, 
  change: { type: Number, required: true } 
}, { timestamps: true });

const Stats = mongoose.models.OverviewStat || mongoose.model('OverviewStat', OverviewStatSchema, 'stats');

export default Stats;
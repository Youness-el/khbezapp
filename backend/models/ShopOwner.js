import mongoose from 'mongoose';

const shopOwnerSchema = new mongoose.Schema({
  name: { type: String, required: true },
  contactInfo: String,
  dateAdded: { type: Date, default: Date.now }
});

export default mongoose.model('ShopOwner', shopOwnerSchema);
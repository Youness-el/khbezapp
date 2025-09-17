import mongoose from 'mongoose';

const transactionSchema = new mongoose.Schema({
  shopOwnerId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'ShopOwner', 
    required: true 
  },
  date: { type: Date, default: Date.now },
  quantityTaken: { type: Number, required: true },
  quantityReturned: { type: Number, default: 0 },
  loavesSold: Number,
  amountOwed: Number,
  profit: Number,
  isPaid: { type: Boolean, default: false }
});

export default mongoose.model('Transaction', transactionSchema);
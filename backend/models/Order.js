import mongoose from "mongoose";

const orderSchema = new mongoose.Schema(
  {
    customer: { type: mongoose.Schema.Types.ObjectId, ref: "Customer", required: true },
    quantity: { type: Number, required: true },
    returned: { type: Number, default: 0 },
    date: { type: Date, default: Date.now },
    paid: { type: Boolean, default: false },
  },
  { timestamps: true }
);

// ✅ الحل: استخدم existing model لو موجود بالفعل
const Order = mongoose.models.Order || mongoose.model("Order", orderSchema);

export default Order;

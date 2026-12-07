import { Schema, model, models } from "mongoose";
import { fulfillmentStatuses } from "@/lib/order-status";

const orderSchema = new Schema({
  reference: { type: String, required: true, unique: true },
  customerId: { type: String, index: true },
  email: { type: String, required: true },
  name: { type: String, required: true },
  phone: { type: String, required: true },
  address: { type: String, required: true },
  instructions: { type: String, maxlength: 500 },
  items: [{ _id: false, productId: String, name: String, quantity: Number, unitAmount: Number }],
  amount: { type: Number, required: true },
  razorpayOrderId: { type: String, unique: true, sparse: true },
  razorpayPaymentId: String,
  paymentStatus: { type: String, enum: ["Pending", "Paid"], default: "Pending" },
  fulfillmentStatus: { type: String, enum: fulfillmentStatuses, default: "Processing" },
}, { timestamps: true });

orderSchema.index({ createdAt: -1, _id: -1 });
export const Order = models.Order || model("Order", orderSchema);

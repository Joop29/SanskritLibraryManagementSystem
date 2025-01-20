import { Schema as _Schema, model } from 'mongoose';
const Schema = _Schema;

const cartItemSchema = new Schema({
  isbn: { type: String, required: true },
  image: { type: String, required: true },
  title: { type: String, required: true },
  publication: { type: String, required: true },
  standard: { type: Number, required: true },
  description: { type: String, required: true },
  publicationYear: { type: String, required: false },
  dimensions: { type: String, required: false },
});

const pendingOrderSchema = new Schema(
  {
    cartId: { type: _Schema.Types.ObjectId, ref: 'Cart', required: false },
    userEmail: { type: String, required: true },
    items: [cartItemSchema],
    customerDetails: {
      firstName: { type: String, required: true },
      lastName: { type: String, required: true },
      phoneNumber: { type: String, required: true },
    },
    orderDate: { type: Date, default: Date.now },
    status: {
      type: String,
      enum: ['Pending Pickup', 'Picked Up', 'Cancelled', 'Order Completed', 'Scheduled Pickup', 'Scheduled Return', 'Order Lost'],
      default: 'Pending Pickup',
    },
    pickupScheduled: { type: Boolean, default: false },
    pickupLocation: { type: String, required: false },
    pickupDate: { type: Date, required: false },
    pickupTime: { type: String, required: false },
    returnScheduled: { type: Boolean, default: false },
    returnLocation: { type: String, required: false },
    returnDate: { type: Date, required: false },
    returnTime: { type: String, required: false },
  },
  {
    timestamps: true,
    collection: 'pendingOrders'
  }
);

pendingOrderSchema.index({ userEmail: 1 });
pendingOrderSchema.index({ pickupDate: 1 });

const PendingOrder = model('PendingOrder', pendingOrderSchema);

export default PendingOrder;

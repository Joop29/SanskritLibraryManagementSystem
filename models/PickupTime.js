import { Schema, model } from 'mongoose';

const timeSlotSchema = new Schema({
  time: { type: String, required: true },
  maxBookings: { type: Number, required: true, min: 1 }, // Only keep maxBookings
});

const pickupTimeSchema = new Schema({
  location: { type: String, required: true },
  day: { type: String, required: true },
  timeSlots: [timeSlotSchema],
});

pickupTimeSchema.pre('save', function (next) {
  this.location = this.location.toLowerCase();
  next();
});

const PickupTime = model('PickupTime', pickupTimeSchema);

export default PickupTime;

import { Schema, model } from 'mongoose';
import { randomBytes } from 'crypto';

const userSchema = new Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, trim: true },
  newEmail: { type: String, required: false },
  password: { type: String, required: true },
  verified: { type: Boolean, default: false },
  verificationToken: { type: String, required: false },
  loginAttempts: { type: Number, default: 0 },
  isLocked: { type: Boolean, default: false },
  resetPasswordToken: { type: String, required: false },
  resetPasswordExpires: { type: Date, required: false },
  role: { type: String, enum: ['user', 'admin'], default: 'user' },
  disabled: { type: Boolean, default: false },
  LoggedIn: { type: Boolean, default: false },
  profileImage: { type: String, required: false },
  lastLoggedIn: { type: Date, required: false }
}, {
  timestamps: true,
});

userSchema.methods.generatePasswordReset = function() {
  this.resetPasswordToken = randomBytes(20).toString('hex');
  this.resetPasswordExpires = Date.now() + 3600000;
};

const User = model('User', userSchema);

export default User;


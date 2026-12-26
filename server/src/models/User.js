import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 50,
    },
    email: {
      type: String,
      required: true,
      unique: true,     // no two hosts with the same email
      lowercase: true,  // "Asha@Gmail.com" is stored as "asha@gmail.com"
      trim: true,
    },
    password: {
      type: String,
      required: true,
      minlength: 8,
      select: false,    // NEVER returned by queries unless asked for explicitly
    },
  },
  { timestamps: true }  // adds createdAt and updatedAt automatically
);

// Before saving: hash the password (only if it's new or changed)
userSchema.pre('save', async function () {
  if (!this.isModified('password')) return;
  this.password = await bcrypt.hash(this.password, 12);
});

// Check a login attempt against the stored hash
userSchema.methods.comparePassword = function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

// When a user is turned into JSON (e.g. sent in a response), remove private fields
userSchema.set('toJSON', {
  transform: (_doc, ret) => {
    delete ret.password;
    delete ret.__v;
    return ret;
  },
});

export const User = mongoose.model('User', userSchema);
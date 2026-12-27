import mongoose from 'mongoose';

const roomSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 80,
    },
    code: {
      type: String,
      required: true,
      unique: true,     // no two rooms can share a code
      uppercase: true,
    },
    host: {
      type: mongoose.Schema.Types.ObjectId, // the _id of a User
      ref: 'User',                          // tells Mongoose which model it points to
      required: true,
      index: true,                          // fast "find all rooms of this host"
    },
    status: {
      type: String,
      enum: ['live', 'ended'],  // only these two values are allowed
      default: 'live',
    },
    endedAt: {
      type: Date,               // set when the host ends the room
    },
  },
  { timestamps: true }          // createdAt + updatedAt
);

// Remove Mongoose's internal version field from JSON responses
roomSchema.set('toJSON', {
  transform: (_doc, ret) => {
    delete ret.__v;
    return ret;
  },
});

export const Room = mongoose.model('Room', roomSchema);
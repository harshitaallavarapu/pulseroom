import mongoose from 'mongoose';

const questionSchema = new mongoose.Schema(
  {
    room: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Room',
      required: true,
      index: true,          // fast "all questions in this room"
    },
    text: {
      type: String,
      required: true,
      trim: true,
      maxlength: 300,
    },
    // Anonymous participant id of whoever asked (never sent to other users)
    authorId: {
      type: String,
      required: true,
    },
    // Participant ids that upvoted — used to stop double votes (never sent to anyone)
    voters: {
      type: [String],
      default: [],
      select: false,
    },
    upvotes: {
      type: Number,
      default: 0,
      min: 0,
    },
    status: {
      type: String,
      enum: ['visible', 'answered', 'hidden'],
      default: 'visible',
    },
    pinned: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

// Never leak who asked or who voted
questionSchema.set('toJSON', {
  transform: (_doc, ret) => {
    delete ret.__v;
    delete ret.voters;
    delete ret.authorId;
    return ret;
  },
});

export const Question = mongoose.model('Question', questionSchema);
import mongoose from 'mongoose';

// One answer choice, stored INSIDE the poll (a subdocument)
const optionSchema = new mongoose.Schema(
  {
    text: { type: String, required: true, trim: true, maxlength: 80 },
    votes: { type: Number, default: 0, min: 0 },
  },
  { _id: false } // options are identified by their position (0, 1, 2…), no ids needed
);

// Who voted for which option — used to allow ONE vote per participant
const voterSchema = new mongoose.Schema(
  {
    participantId: { type: String, required: true },
    option: { type: Number, required: true },
  },
  { _id: false }
);

const pollSchema = new mongoose.Schema(
  {
    room: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Room',
      required: true,
      index: true,
    },
    question: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200,
    },
    options: {
      type: [optionSchema],
      validate: {
        validator: (options) => options.length >= 2 && options.length <= 6,
        message: 'A poll needs 2 to 6 options',
      },
    },
    voters: {
      type: [voterSchema],
      default: [],
      select: false, // never loaded unless asked for
    },
    totalVotes: {
      type: Number,
      default: 0,
      min: 0,
    },
    status: {
      type: String,
      enum: ['open', 'closed'],
      default: 'open',
    },
    closedAt: {
      type: Date,
    },
  },
  { timestamps: true }
);

// At most ONE open poll per room — enforced by MongoDB itself (closed polls don't count)

  pollSchema.index(
  { room: 1, status: 1 },
  { unique: true, partialFilterExpression: { status: 'open' } }
);

// Never reveal who voted for what
pollSchema.set('toJSON', {
  transform: (_doc, ret) => {
    delete ret.__v;
    delete ret.voters;
    return ret;
  },
});

export const Poll = mongoose.model('Poll', pollSchema);
import mongoose, { Document, Schema } from 'mongoose';

export type LogStatus = 'in-progress' | 'completed' | 'blocked';
export type MoodRating = 1 | 2 | 3 | 4 | 5;

export interface ILog extends Document {
  _id: mongoose.Types.ObjectId;
  user: mongoose.Types.ObjectId;
  title: string;
  description: string;
  project: string;
  tags: string[];        // tech tags e.g. ['Node.js', 'MongoDB', 'TypeScript']
  status: LogStatus;
  mood: MoodRating;      // 1-5 — how productive did you feel? Great for weekly summary
  timeSpentMinutes: number;
  blockers?: string;     // optional: what slowed you down
  logDate: Date;
  createdAt: Date;
  updatedAt: Date;
}

const LogSchema = new Schema<ILog>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Log title is required'],
      trim: true,
      maxlength: [100, 'Title cannot exceed 100 characters'],
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      maxlength: [2000, 'Description cannot exceed 2000 characters'],
    },
    project: {
      type: String,
      required: [true, 'Project name is required'],
      trim: true,
      maxlength: [60, 'Project name cannot exceed 60 characters'],
    },
    tags: {
      type: [String],
      default: [],
      validate: {
        validator: (tags: string[]) => tags.length <= 10,
        message: 'Cannot have more than 10 tags per log',
      },
    },
    status: {
      type: String,
      enum: ['in-progress', 'completed', 'blocked'],
      default: 'completed',
    },
    mood: {
      type: Number,
      min: [1, 'Mood must be at least 1'],
      max: [5, 'Mood cannot exceed 5'],
      required: [true, 'Mood rating is required'],
    },
    timeSpentMinutes: {
      type: Number,
      required: [true, 'Time spent is required'],
      min: [1, 'Time spent must be at least 1 minute'],
      max: [1440, 'Time spent cannot exceed 1440 minutes (24 hours)'],
    },
    blockers: {
      type: String,
      trim: true,
      maxlength: [500, 'Blockers cannot exceed 500 characters'],
    },
    logDate: {
      type: Date,
      required: [true, 'Log date is required'],
      default: Date.now,
    },
  },
  { timestamps: true }
);

// Compound index for efficient user+date queries
LogSchema.index({ user: 1, logDate: -1 });
LogSchema.index({ user: 1, tags: 1 });
LogSchema.index({ user: 1, project: 1 });

export default mongoose.model<ILog>('Log', LogSchema);

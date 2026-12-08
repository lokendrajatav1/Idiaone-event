import mongoose, { Document, Model, Schema, Types } from 'mongoose';

export interface IAwardCategory extends Document {
  title: string;
  slug: string;
  track: string;
  description: string;
  eligibilityCriteria: string;
  isActive: boolean;
  createdBy?: Types.ObjectId | null;
  createdAt: Date;
  updatedAt: Date;
}

const awardCategorySchema = new Schema<IAwardCategory>(
  {
    title: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      minlength: 3,
      maxlength: 120,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    track: {
      type: String,
      required: true,
      trim: true,
      default: 'General',
      index: true,
    },
    description: {
      type: String,
      required: true,
      trim: true,
      minlength: 10,
      maxlength: 2000,
    },
    eligibilityCriteria: {
      type: String,
      required: true,
      trim: true,
      minlength: 10,
      maxlength: 2000,
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret: Record<string, unknown>) {
        delete ret.__v;
        return ret;
      },
    },
  }
);

awardCategorySchema.index({ isActive: 1, track: 1, title: 1 });

export const AwardCategory: Model<IAwardCategory> =
  mongoose.models.AwardCategory ||
  mongoose.model<IAwardCategory>('AwardCategory', awardCategorySchema);

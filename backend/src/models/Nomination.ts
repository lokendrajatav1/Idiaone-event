import mongoose, { Document, Model, Schema, Types } from 'mongoose';

export type NominationType = 'Self' | 'Someone';
export type AgeGroup = '8-17' | '18-25' | '26-35' | '36-50' | '50+';
export type NominationStatus = 'Pending' | 'Accepted' | 'Rejected';

export interface IGuardianInfo {
  fullName: string;
  relationship: string;
  mobile: string;
  email: string;
}

export interface INomination extends Document {
  nominationId: string;
  submittedBy: Types.ObjectId;
  awardCategory: Types.ObjectId;
  nominationType: NominationType;
  nomineeName: string;
  ageGroup: AgeGroup;
  mobile: string;
  email: string;
  socialProfileUrl: string;
  biography: string;
  guardian?: IGuardianInfo;
  status: NominationStatus;
  adminRemarks: string;
  reviewedBy?: Types.ObjectId | null;
  reviewedAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const guardianSchema = new Schema<IGuardianInfo>(
  {
    fullName: { type: String, required: true, trim: true },
    relationship: { type: String, required: true, trim: true },
    mobile: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
  },
  { _id: false }
);

const nominationSchema = new Schema<INomination>(
  {
    nominationId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      index: true,
    },
    submittedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    awardCategory: {
      type: Schema.Types.ObjectId,
      ref: 'AwardCategory',
      required: true,
      index: true,
    },
    nominationType: {
      type: String,
      enum: ['Self', 'Someone'],
      required: true,
    },
    nomineeName: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 120,
    },
    ageGroup: {
      type: String,
      enum: ['8-17', '18-25', '26-35', '36-50', '50+'],
      required: true,
      index: true,
    },
    mobile: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },
    socialProfileUrl: {
      type: String,
      required: true,
      trim: true,
    },
    biography: {
      type: String,
      required: true,
      trim: true,
      minlength: 20,
      maxlength: 2000,
    },
    guardian: {
      type: guardianSchema,
      required: false,
    },
    status: {
      type: String,
      enum: ['Pending', 'Accepted', 'Rejected'],
      default: 'Pending',
      index: true,
    },
    adminRemarks: {
      type: String,
      trim: true,
      default: '',
      maxlength: 1000,
    },
    reviewedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    reviewedAt: {
      type: Date,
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

// Prevent duplicate nominations by the same user for the same award category
nominationSchema.index({ submittedBy: 1, awardCategory: 1 }, { unique: true });

// Prevent nominating the exact same nominee email twice in the same award category
nominationSchema.index({ awardCategory: 1, email: 1 }, { unique: true });

export const Nomination: Model<INomination> =
  mongoose.models.Nomination ||
  mongoose.model<INomination>('Nomination', nominationSchema);

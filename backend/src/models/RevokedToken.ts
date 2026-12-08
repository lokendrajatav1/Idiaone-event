import mongoose, { Document, Model, Schema } from 'mongoose';

export interface IRevokedToken extends Document {
  tokenHash: string;
  expiresAt: Date;
}

const revokedTokenSchema = new Schema<IRevokedToken>({
  tokenHash: { type: String, required: true, unique: true, index: true },
  expiresAt: { type: Date, required: true, index: { expires: 0 } },
});

export const RevokedToken: Model<IRevokedToken> =
  mongoose.models.RevokedToken ||
  mongoose.model<IRevokedToken>('RevokedToken', revokedTokenSchema);

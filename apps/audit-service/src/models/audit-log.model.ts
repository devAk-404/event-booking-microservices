import { Schema, model, Document } from 'mongoose';

export interface AuditLogDocument extends Document {
  eventId: string;
  eventType: string;
  aggregateType: string;
  aggregateId: string;
  payload: Record<string, any>;
  createdAt: Date;
  correlationId: string;
}

const auditLogSchema = new Schema<AuditLogDocument>(
  {
    eventId: {
      type: String,
      required: true,
      unique: true,
    },

    correlationId: {
      type: String,
      index: true,
    },
    eventType: {
      type: String,
      required: true,
    },
    aggregateType: {
      type: String,
      required: true,
      index: true,
    },
    aggregateId: {
      type: String,
      required: true,
      index: true,
    },
    payload: {
      type: Schema.Types.Mixed,
      required: true,
    },
    createdAt: {
      type: Date,
      default: Date.now,
      immutable: true,
    },
  },
  {
    versionKey: false,
  }
);

// Compound index for aggregate lookups
auditLogSchema.index({ aggregateType: 1, aggregateId: 1 });
auditLogSchema.index({ aggregateType: 1, aggregateId: 1, createdAt: -1 });
auditLogSchema.index({ eventType: 1, createdAt: -1 });

export const AuditLog = model<AuditLogDocument>('AuditLog', auditLogSchema);

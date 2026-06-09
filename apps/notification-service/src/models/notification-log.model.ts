import mongoose from 'mongoose';

const notificationLogSchema = new mongoose.Schema(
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
      type: Object,
      required: true,
    },

    status: {
      type: String,
      default: 'SENT',
    },
  },
  {
    timestamps: true,
  }
);

notificationLogSchema.index({
  aggregateType: 1,
  aggregateId: 1,
  createdAt: -1,
});

notificationLogSchema.index({
  eventType: 1,
  createdAt: -1,
});

export const NotificationLog = mongoose.model(
  'NotificationLog',
  notificationLogSchema
);

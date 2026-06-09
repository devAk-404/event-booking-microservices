"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getChannel = getChannel;
exports.closeRabbitMq = closeRabbitMq;
const amqplib_1 = __importDefault(require("amqplib"));
let connection = null;
let channel = null;
async function getChannel() {
    if (channel) {
        return channel;
    }
    connection = await amqplib_1.default.connect(process.env.RABBITMQ_URL ?? 'amqp://guest:guest@localhost:5672');
    channel = await connection.createChannel();
    return channel;
}
async function closeRabbitMq() {
    if (channel) {
        await channel.close();
        channel = null;
    }
    if (connection) {
        await connection.close();
        connection = null;
    }
}

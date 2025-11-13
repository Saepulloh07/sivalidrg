// backend/shared/rabbitmq/consumer.js
const amqp = require("amqplib");
require("dotenv").config();

let channel = null;

async function connect() {
  const conn = await amqp.connect(process.env.RABBITMQ_URL);
  channel = await conn.createChannel();
  await channel.assertQueue(process.env.QUEUE_AI_PROCESS, { durable: true });
  console.log("RabbitMQ consumer ready");
}

async function consumeAiQueue(callback) {
  if (!channel) await connect();
  channel.consume(
    process.env.QUEUE_AI_PROCESS,
    async (msg) => {
      if (msg !== null) {
        try {
          await callback(msg);
          channel.ack(msg);
        } catch (err) {
          console.error("AI worker error:", err);
          channel.nack(msg, false, true);
        }
      }
    },
    { noAck: false }
  );
}

module.exports = { consumeAiQueue, connect };

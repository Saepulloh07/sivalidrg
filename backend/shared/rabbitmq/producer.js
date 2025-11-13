// backend/shared/rabbitmq/producer.js
const amqp = require("amqplib");
require("dotenv").config();

let connection = null;
let channel = null;
const QUEUE_NAME = process.env.QUEUE_AI_PROCESS || "ai_process_queue";

async function connect() {
  if (channel) return channel;

  try {
    connection = await amqp.connect(process.env.RABBITMQ_URL, {
      heartbeat: 60,
    });

    connection.on("error", (err) => {
      console.error("[RabbitMQ] Connection error:", err.message);
      resetConnection();
    });

    connection.on("close", () => {
      console.warn("[RabbitMQ] Connection closed. Reconnecting in 5s...");
      resetConnection();
      setTimeout(connect, 5000);
    });

    channel = await connection.createChannel();
    await channel.assertQueue(QUEUE_NAME, { durable: true });
    console.log(`[RabbitMQ] Connected & queue '${QUEUE_NAME}' asserted`);
    return channel;
  } catch (err) {
    console.error("[RabbitMQ] Connection failed:", err.message);
    resetConnection();
    setTimeout(connect, 5000);
  }
}

function resetConnection() {
  connection = null;
  channel = null;
}

async function publishAiJob(payload) {
  try {
    if (!channel) await connect();

    const message = Buffer.from(JSON.stringify(payload));
    const sent = channel.sendToQueue(QUEUE_NAME, message, {
      persistent: true,
      contentType: "application/json",
    });

    if (sent) {
      console.log(`[Producer] Job sent: document_id=${payload.document_id}`);
    } else {
      console.warn("[Producer] Message buffered (queue full)");
    }
    return sent;
  } catch (err) {
    console.error("[Producer] Publish error:", err.message);
    resetConnection();
    return false;
  }
}

module.exports = { publishAiJob, connect };

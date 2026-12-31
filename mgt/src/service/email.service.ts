import nodemailer from "nodemailer";

function createTransport() {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS } = process.env;
  const port = Number(SMTP_PORT);
  if (!SMTP_HOST || ![465, 587].includes(port) || !SMTP_USER || !SMTP_PASS) {
    throw new Error("Invalid SMTP configuration");
  }
  return nodemailer.createTransport({
    host: SMTP_HOST, port, secure: port === 465, requireTLS: true,
    auth: { user: SMTP_USER, pass: SMTP_PASS },
    pool: true, maxConnections: 3, maxMessages: 100,
    connectionTimeout: 10000, greetingTimeout: 10000, socketTimeout: 20000,
  });
}

let transport: ReturnType<typeof createTransport> | undefined;

export async function sendMail(message: { to: string; subject: string; text: string; html?: string }) {
  const from = process.env.MAIL_FROM;
  if (!from) throw new Error("Missing MAIL_FROM");
  transport ??= createTransport();
  const { messageId, accepted, rejected } = await transport.sendMail({ ...message, from });
  return { messageId, accepted, rejected };
}

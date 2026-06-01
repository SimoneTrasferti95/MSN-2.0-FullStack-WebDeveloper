import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT),
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS
  }
});

type MailOptions = {
  to: string;
  subject: string;
  html: string;
};

type InitialPasswordEmail = {
  to: string;
  name: string;
  password: string;
};

type ResetPasswordEmail = {
  to: string;
  name: string;
  resetLink: string;
};

type WelcomeEmail = {
  to: string;
  name: string;
};

export const sendMail = async ({
  to,
  subject,
  html
}: MailOptions): Promise<void> => {
  await transporter.sendMail({
    from: process.env.MAIL_FROM,
    to,
    subject,
    html
  });
};

export const sendInitialPasswordEmail = async ({
  to,
  name,
  password
}: InitialPasswordEmail): Promise<void> => {
  await sendMail({
    to,
    subject: 'MSN2 - Password iniziale',
    html: `
      <div style="font-family: Arial, sans-serif; background:#020617; color:white; padding:30px;">
        <div style="max-width:560px; margin:auto; background:#0f172a; padding:28px; border-radius:20px;">
          <h1 style="color:#38bdf8; margin-top:0;">Benvenuto su MSN2</h1>

          <p>Ciao <strong>${name}</strong>,</p>

          <p>Il tuo account è stato approvato dall'amministratore.</p>

          <p>La tua password iniziale è:</p>

          <div style="font-size:24px; font-weight:bold; background:#111827; padding:16px; border-radius:14px; text-align:center; color:#22c55e;">
            ${password}
          </div>

          <p style="margin-top:22px;">
            Al primo accesso ti verrà chiesto di cambiarla.
          </p>

          <p style="color:#94a3b8; font-size:13px;">
            MSN2 Messenger
          </p>
        </div>
      </div>
    `
  });
};

export const sendResetPasswordEmail = async ({
  to,
  name,
  resetLink
}: ResetPasswordEmail): Promise<void> => {
  await sendMail({
    to,
    subject: 'MSN2 - Recupero password',
    html: `
      <div style="font-family: Arial, sans-serif; background:#020617; color:white; padding:30px;">
        <div style="max-width:560px; margin:auto; background:#0f172a; padding:28px; border-radius:20px;">
          <h1 style="color:#38bdf8; margin-top:0;">Recupero password MSN2</h1>

          <p>Ciao <strong>${name}</strong>,</p>

          <p>Hai richiesto il reset della password.</p>

          <a
            href="${resetLink}"
            style="display:inline-block; margin-top:18px; padding:14px 22px; border-radius:14px; background:#2563eb; color:white; text-decoration:none; font-weight:bold;"
          >
            Reimposta password
          </a>

          <p style="margin-top:22px; color:#94a3b8;">
            Se non sei stato tu, ignora questa email.
          </p>
        </div>
      </div>
    `
  });
};

export const sendWelcomeEmail = async ({
  to,
  name
}: WelcomeEmail): Promise<void> => {
  await sendMail({
    to,
    subject: 'Benvenuto ufficialmente su MSN2',
    html: `
      <div style="font-family: Arial, sans-serif; background:#020617; color:white; padding:30px;">
        <div style="max-width:560px; margin:auto; background:#0f172a; padding:28px; border-radius:20px;">
          <h1 style="color:#38bdf8; margin-top:0;">MSN2 Messenger</h1>

          <p>Ciao <strong>${name}</strong>,</p>

          <p>Benvenuto ufficialmente su MSN2.</p>

          <p>Buone chat, trilli e chiamate 😄</p>
        </div>
      </div>
    `
  });
};
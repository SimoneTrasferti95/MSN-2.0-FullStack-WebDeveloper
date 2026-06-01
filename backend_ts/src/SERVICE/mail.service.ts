import nodemailer from 'nodemailer';

type SendMailData = {
  to: string;
  subject: string;
  html: string;
};

type InitialPasswordEmailData = {
  to: string;
  name: string;
  password: string;
};

type ResetPasswordEmailData = {
  to: string;
  name: string;
  resetLink: string;
};

type WelcomeEmailData = {
  to: string;
  name: string;
};

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST as string,

  port: Number(
    process.env.SMTP_PORT
  ),

  auth: {
    user:
      process.env.SMTP_USER as string,

    pass:
      process.env.SMTP_PASS as string,
  },
});

export const sendMail = async ({
  to,
  subject,
  html,
}: SendMailData): Promise<void> => {
  await transporter.sendMail({
    from:
      process.env.MAIL_FROM as string,

    to,
    subject,
    html,
  });
};

export const sendInitialPasswordEmail =
  async ({
    to,
    name,
    password,
  }: InitialPasswordEmailData): Promise<void> => {
    await sendMail({
      to,

      subject:
        'Benvenuto su MSN2 - Password iniziale',

      html: `
      <h2>Benvenuto su MSN2, ${name}!</h2>

      <p>Il tuo account è stato creato.</p>

      <p>La tua password iniziale è:</p>

      <h3>${password}</h3>

      <p>Al primo accesso dovrai cambiarla obbligatoriamente.</p>
    `,
    });
  };

export const sendResetPasswordEmail =
  async ({
    to,
    name,
    resetLink,
  }: ResetPasswordEmailData): Promise<void> => {
    await sendMail({
      to,

      subject:
        'MSN2 - Recupero password',

      html: `
      <h2>Ciao ${name},</h2>

      <p>Hai richiesto il recupero password per MSN2.</p>

      <p>Clicca qui per crearne una nuova:</p>

      <a href="${resetLink}">
        ${resetLink}
      </a>

      <p>
        Se non sei stato tu,
        ignora questa email.
      </p>
    `,
    });
  };

export const sendWelcomeEmail =
  async ({
    to,
    name,
  }: WelcomeEmailData): Promise<void> => {
    await sendMail({
      to,

      subject:
        'Benvenuto ufficialmente su MSN2',

      html: `
      <h2>Benvenuto su MSN2, ${name}!</h2>

      <p>Il tuo account è pronto.</p>

      <p>
        Buone chat, trilli e chiamate 😄
      </p>
    `,
    });
  };
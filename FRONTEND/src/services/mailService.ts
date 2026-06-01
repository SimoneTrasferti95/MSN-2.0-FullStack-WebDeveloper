import nodemailer from 'nodemailer';

export const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT),
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS
  }
});

export const sendResetPasswordEmail = async (
  email: string,
  username: string,
  token: string
) => {
  const resetLink = `${process.env.CLIENT_URL}/reset-password/${token}`;

  await transporter.sendMail({
    from: process.env.MAIL_FROM,
    to: email,
    subject: 'Reset password MSN2',
    html: `
      <div style="font-family: Arial; padding: 30px; background: #0f172a; color: white;">
        <h1 style="color:#38bdf8;">MSN2 Messenger</h1>

        <p>Ciao <strong>${username}</strong>,</p>

        <p>Abbiamo ricevuto una richiesta di reset password.</p>

        <a
          href="${resetLink}"
          style="
            display:inline-block;
            margin-top:20px;
            padding:14px 22px;
            border-radius:12px;
            background:#2563eb;
            color:white;
            text-decoration:none;
            font-weight:bold;
          "
        >
          Reimposta password
        </a>

        <p style="margin-top:30px;color:#94a3b8;">
          Se non sei stato tu, ignora questa email.
        </p>
      </div>
    `
  });
};
import nodemailer from "nodemailer";

export async function sendActivationEmail(
  toEmail: string,
  activationToken: string,
): Promise<void> {
  if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
    console.log(
      `[SMTP SIMULASI] Tujuan: ${toEmail} | Kode Aktivasi: ${activationToken}`,
    );
    return;
  }

  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || "smtp.gmail.com",
    port: Number(process.env.SMTP_PORT) || 587,
    secure: false,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });

  await transporter.sendMail({
    from: `"Admin Inventaris Klinis" <${process.env.SMTP_USER}>`,
    to: toEmail,
    subject: "Aktivasi Akun Sistem Transkrip Klinis",
    html: `
      <h3>Aktivasi Akun Anda</h3>
      <p>Gunakan kode berikut untuk mengaktifkan akun Anda:</p>
      <h2 style="letter-spacing: 3px;">${activationToken}</h2>
    `,
  });
}

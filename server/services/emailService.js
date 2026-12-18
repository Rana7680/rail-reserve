const nodemailer = require("nodemailer");

const isEmailConfigured = () =>
  Boolean(
    process.env.SMTP_HOST &&
      process.env.SMTP_USER &&
      process.env.SMTP_PASS &&
      process.env.SMTP_FROM
  );

const sendPasswordResetEmail = async (to, resetUrl) => {
  if (!isEmailConfigured()) {
    const error = new Error("SMTP settings are not configured");
    error.code = "SMTP_NOT_CONFIGURED";
    throw error;
  }

  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: process.env.SMTP_SECURE === "true",
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS
    }
  });

  await transporter.sendMail({
    from: process.env.SMTP_FROM,
    to,
    subject: "RailReserve password reset",
    text: resetUrl
      ? `A password reset was requested for your RailReserve account. Use this link within 30 minutes:\n\n${resetUrl}\n\nIf you did not request this, ignore this email.`
      : "A password reset was requested for this email address. If it belongs to a RailReserve account, a valid reset link will be sent. If you did not request this, ignore this email.",
    html: resetUrl
      ? `<p>A password reset was requested for your RailReserve account.</p><p><a href="${resetUrl}">Reset your password</a></p><p>This link expires in 30 minutes. If you did not request this, ignore this email.</p>`
      : "<p>A password reset was requested for this email address. If it belongs to a RailReserve account, a valid reset link will be sent. If you did not request this, ignore this email."
  });
};

module.exports = { isEmailConfigured, sendPasswordResetEmail };

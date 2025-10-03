import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
  host: process.env.MAIL_HOST,
  port: Number(process.env.MAIL_PORT),
  auth: {
    user: process.env.MAIL_USER,
    pass: process.env.MAIL_PASS,
  }
});

export const sendResetPasswordEmail = async (email: string, token: string) => {
  const resetLink = `${process.env.NEXTAUTH_URL}/auth/reset-password?token=${token}`;
  // const logoUrl = "https://yourdomain.com/logo2.png"; // Replace with your actual logo URL

  await transporter.sendMail({
    from: '"Mosab Gaafow" <devmuscab@gmail.com>',
    to: email,
    subject: "Password Reset Request",
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <title>Password Reset Request</title>
        <style>
          body { font-family: Arial, sans-serif; background-color: #f4f4f4; margin: 0; padding: 0; }
          .container { max-width: 500px; margin: 30px auto; background: #ffffff; padding: 20px; border-radius: 8px;
            box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1); text-align: center; }
          .logo { width: 120px; margin-bottom: 20px; }
          h2 { color: #333; }
          p { color: #555; font-size: 16px; line-height: 1.5; }
          .button { display: inline-block; background-color: #007bff; color: #ffffff; padding: 12px 20px; font-size: 16px;
            border-radius: 5px; text-decoration: none; margin-top: 20px; }
          .footer { margin-top: 20px; font-size: 14px; color: #777; }
          @media (max-width: 600px) { .container { width: 90%; } }
        </style>
      </head>
      <body>
        <div class="container">
          <img src="/logo2.png" alt="Company Logo" class="logo">
          <h2>Password Reset Request</h2>
          <p>Hello,</p>
          <p>You requested to reset your password. Click the button below to proceed:</p>
          <a href="${resetLink}" class="button">Reset Password</a>
          <p>If you did not request this, please ignore this email.</p>
          <p class="footer">This link will expire in 1 hour.</p>
        </div>
      </body>
      </html>
    `,
  });
};



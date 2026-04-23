const express = require('express');
const nodemailer = require('nodemailer');
const router = express.Router();

// POST /api/contact
router.post('/', async (req, res) => {
  try {
    const { name, email, message } = req.body;

    // Validate
    if (!name || !email || !message) {
      return res.status(400).json({ error: 'All fields are required.' });
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ error: 'Invalid email address.' });
    }

    if (message.length > 5000) {
      return res.status(400).json({ error: 'Message too long (max 5000 characters).' });
    }

    // Configure transporter
    // Users should set these env variables:
    // SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, CONTACT_TO_EMAIL
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || 'smtp.gmail.com',
      port: parseInt(process.env.SMTP_PORT) || 587,
      secure: false,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });

    const mailOptions = {
      from: `"Portfolio Contact" <${process.env.SMTP_USER}>`,
      to: process.env.CONTACT_TO_EMAIL || process.env.SMTP_USER,
      replyTo: email,
      subject: `Portfolio Contact: ${name}`,
      html: `
        <div style="font-family: 'Segoe UI', sans-serif; max-width: 600px; margin: 0 auto; padding: 40px 20px;">
          <div style="background: linear-gradient(135deg, #6c63ff, #00d4ff); padding: 3px; border-radius: 12px;">
            <div style="background: #1a1a1a; padding: 30px; border-radius: 10px;">
              <h2 style="color: #fff; margin: 0 0 20px 0; font-size: 24px;">New Contact Message</h2>
              <div style="margin-bottom: 16px;">
                <span style="color: #888; font-size: 12px; text-transform: uppercase; letter-spacing: 1px;">Name</span>
                <p style="color: #fff; margin: 4px 0 0; font-size: 16px;">${name}</p>
              </div>
              <div style="margin-bottom: 16px;">
                <span style="color: #888; font-size: 12px; text-transform: uppercase; letter-spacing: 1px;">Email</span>
                <p style="color: #6c63ff; margin: 4px 0 0; font-size: 16px;">${email}</p>
              </div>
              <div style="margin-bottom: 16px;">
                <span style="color: #888; font-size: 12px; text-transform: uppercase; letter-spacing: 1px;">Message</span>
                <p style="color: #ccc; margin: 4px 0 0; font-size: 14px; line-height: 1.6;">${message.replace(/\n/g, '<br>')}</p>
              </div>
              <hr style="border: none; border-top: 1px solid #333; margin: 20px 0;">
              <p style="color: #555; font-size: 12px; margin: 0;">Sent from your portfolio website</p>
            </div>
          </div>
        </div>
      `,
    };

    // Only attempt to send if SMTP credentials are configured
    if (process.env.SMTP_USER && process.env.SMTP_PASS) {
      await transporter.sendMail(mailOptions);
    } else {
      console.log('📧 Contact form submission (SMTP not configured):');
      console.log(`   Name: ${name}`);
      console.log(`   Email: ${email}`);
      console.log(`   Message: ${message}`);
    }

    res.json({ success: true, message: 'Message sent successfully!' });
  } catch (error) {
    console.error('Contact form error:', error);
    res.status(500).json({ error: 'Failed to send message. Please try again.' });
  }
});

module.exports = router;

const express = require('express');
const nodemailer = require('nodemailer');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
require('dotenv').config();

const app = express();

// Configure multer for file uploads
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        const uploadDir = 'uploads/';
        if (!fs.existsSync(uploadDir)) {
            fs.mkdirSync(uploadDir);
        }
        cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
        // Keep original filename with timestamp to avoid conflicts
        const timestamp = Date.now();
        const originalName = file.originalname;
        cb(null, `${timestamp}-${originalName}`);
    }
});

// File filter to allow common attachment types
const fileFilter = (req, file, cb) => {
    const allowedTypes = [
        'application/pdf',
        'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'application/vnd.ms-excel',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'text/plain',
        'image/jpeg',
        'image/png',
        'image/gif'
    ];

    if (allowedTypes.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new Error(`File type ${file.mimetype} not allowed. Allowed types: PDF, DOC, DOCX, XLS, XLSX, TXT, JPG, PNG, GIF`));
    }
};

const upload = multer({
    storage: storage,
    fileFilter: fileFilter,
    limits: {
        fileSize: 10 * 1024 * 1024 // 10MB limit
    }
});

// Middleware
app.use(express.json());
app.use(cors());

// Email transporter configuration
const createTransporter = () => {
    return nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: parseInt(process.env.SMTP_PORT),
        secure: process.env.SMTP_SECURE === 'true', // true for 465, false for other ports
        auth: {
            user: process.env.SENDER_EMAIL,
            pass: process.env.SENDER_PASSWORD
        }
    });
};

// Input validation middleware
const validateEmailInput = (req, res, next) => {
    const { receiverEmail, message, subject } = req.body;

    // Check required fields
    if (!receiverEmail || !message) {
        return res.status(400).json({
            success: false,
            error: 'receiverEmail and message are required fields'
        });
    }

    // Basic email format validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(receiverEmail)) {
        return res.status(400).json({
            success: false,
            error: 'Invalid email format'
        });
    }

    next();
};

// Function to clean up uploaded files
const cleanupFiles = (filePaths) => {
    filePaths.forEach(filePath => {
        if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
        }
    });
};

// API endpoint for sending email
app.post('/api/send-email', validateEmailInput, async (req, res) => {
    try {
        const { receiverEmail, message, subject = 'New Message' } = req.body;

        // Create transporter
        const transporter = createTransporter();

        // Email options
        const mailOptions = {
            from: {
                name: process.env.SENDER_NAME,
                address: process.env.SENDER_EMAIL
            },
            to: receiverEmail,
            subject: subject,
            text: message,
            html: `
        <div style="font-family: Arial, sans-serif; line-height: 1.6;">
          <p>${message.replace(/\n/g, '<br>')}</p>
          <hr>
          <p style="color: #666; font-size: 12px;">
            This email was sent from: ${process.env.SENDER_EMAIL}
          </p>
        </div>
      `
        };

        // Send email
        const info = await transporter.sendMail(mailOptions);

        res.status(200).json({
            success: true,
            message: 'Email sent successfully',
            messageId: info.messageId,
            recipient: receiverEmail
        });

    } catch (error) {
        console.error('Error sending email:', error);

        // Handle specific error types
        let errorMessage = 'Failed to send email';
        if (error.code === 'EAUTH') {
            errorMessage = 'Authentication failed. Please check email credentials.';
        } else if (error.code === 'ECONNECTION') {
            errorMessage = 'Connection failed. Please check SMTP settings.';
        }

        res.status(500).json({
            success: false,
            error: errorMessage
        });
    }
});

// API endpoint for sending email with attachments
app.post('/api/send-email-with-attachments', upload.array('attachments', 5), async (req, res) => {
    const uploadedFiles = req.files || [];
    const filePaths = uploadedFiles.map(file => file.path);

    try {
        const { receiverEmail, message, subject = 'New Message' } = req.body;

        // Validate required fields
        if (!receiverEmail || !message) {
            cleanupFiles(filePaths);
            return res.status(400).json({
                success: false,
                error: 'receiverEmail and message are required fields'
            });
        }

        // Validate email format
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(receiverEmail)) {
            cleanupFiles(filePaths);
            return res.status(400).json({
                success: false,
                error: 'Invalid email format'
            });
        }

        // Create transporter
        const transporter = createTransporter();

        // Prepare attachments
        const attachments = uploadedFiles.map(file => ({
            filename: file.originalname,
            path: file.path,
            contentType: file.mimetype
        }));

        // Email options
        const mailOptions = {
            from: {
                name: process.env.SENDER_NAME,
                address: process.env.SENDER_EMAIL
            },
            to: receiverEmail,
            subject: subject,
            text: message,
            html: `
                <div style="font-family: Arial, sans-serif; line-height: 1.6;">
                    <p>${message.replace(/\n/g, '<br>')}</p>
                    ${attachments.length > 0 ? `
                        <hr>
                        <p><strong>Attachments:</strong> ${attachments.map(att => att.filename).join(', ')}</p>
                    ` : ''}
                    <hr>
                    <p style="color: #666; font-size: 12px;">
                        This email was sent from: ${process.env.SENDER_EMAIL}
                    </p>
                </div>
            `,
            attachments: attachments
        };

        // Send email
        const info = await transporter.sendMail(mailOptions);

        // Clean up uploaded files after successful send
        cleanupFiles(filePaths);

        res.status(200).json({
            success: true,
            message: 'Email sent successfully with attachments',
            messageId: info.messageId,
            recipient: receiverEmail,
            attachmentCount: attachments.length,
            attachments: attachments.map(att => att.filename)
        });

    } catch (error) {
        console.error('Error sending email with attachments:', error);

        // Clean up uploaded files on error
        cleanupFiles(filePaths);

        // Handle specific error types
        let errorMessage = 'Failed to send email with attachments';
        if (error.code === 'EAUTH') {
            errorMessage = 'Authentication failed. Please check email credentials.';
        } else if (error.code === 'ECONNECTION') {
            errorMessage = 'Connection failed. Please check SMTP settings.';
        } else if (error.code === 'LIMIT_FILE_SIZE') {
            errorMessage = 'File size too large. Maximum file size is 10MB.';
        } else if (error.message.includes('File type')) {
            errorMessage = error.message;
        }

        res.status(500).json({
            success: false,
            error: errorMessage
        });
    }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
    res.status(200).json({
        success: true,
        message: 'Email API is running',
        timestamp: new Date().toISOString()
    });
});

// Test email configuration endpoint
app.get('/api/test-config', async (req, res) => {
    try {
        const transporter = createTransporter();
        await transporter.verify();

        res.status(200).json({
            success: true,
            message: 'Email configuration is valid'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: 'Email configuration is invalid',
            details: error.message
        });
    }
});

// 404 handler
app.use('*', (req, res) => {
    res.status(404).json({
        success: false,
        error: 'Endpoint not found'
    });
});

// Error handling middleware
app.use((error, req, res, next) => {
    console.error('Unhandled error:', error);
    res.status(500).json({
        success: false,
        error: 'Internal server error'
    });
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`🚀 Email API server is running on port ${PORT}`);
    console.log(`📧 Sender email: ${process.env.SENDER_EMAIL}`);
    console.log(`🏥 Health check: http://localhost:${PORT}/api/health`);
    console.log(`🔧 Test config: http://localhost:${PORT}/api/test-config`);
});

module.exports = app;
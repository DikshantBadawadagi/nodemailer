# Email API

A simple REST API for sending emails using Node.js, Express, and Nodemailer.

## Features

- Send emails via REST API endpoint
- Fixed sender email configuration
- Input validation
- HTML and plain text email support
- Error handling
- Health check endpoint

## Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

Edit the `.env` file with your email credentials:

```env
# Email Configuration
SENDER_EMAIL=your-email@gmail.com
SENDER_PASSWORD=your-app-password
SENDER_NAME=Your Name

# SMTP Configuration (Gmail example)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false

# Server Configuration
PORT=3000
```

#### For Gmail Users:

1. Enable 2-Factor Authentication on your Gmail account
2. Generate an App Password:
   - Go to Google Account settings
   - Security → 2-Step Verification → App passwords
   - Select "Mail" and generate password
   - Use this password in `SENDER_PASSWORD`

#### For Other Email Providers:

- **Outlook/Hotmail**: `smtp-mail.outlook.com`, port `587`
- **Yahoo**: `smtp.mail.yahoo.com`, port `587`
- **Custom SMTP**: Update host and port accordingly

### 3. Start the Server

```bash
# Development mode (with auto-restart)
npm run dev

# Production mode
npm start
```

## API Endpoints

### Send Email (Basic)

**POST** `/api/send-email`

**Request Body:**

```json
{
  "receiverEmail": "recipient@example.com",
  "message": "Your email message here",
  "subject": "Optional subject (defaults to 'New Message')"
}
```

**Success Response:**

```json
{
  "success": true,
  "message": "Email sent successfully",
  "messageId": "unique-message-id",
  "recipient": "recipient@example.com"
}
```

### Send Email with Attachments

**POST** `/api/send-email-with-attachments`

**Content-Type:** `multipart/form-data`

**Form Fields:**

- `receiverEmail` (required): Recipient's email address
- `message` (required): Email message content
- `subject` (optional): Email subject line
- `attachments` (optional): File(s) to attach (max 5 files, 10MB each)

**Supported File Types:**

- PDF files (`.pdf`)
- Word documents (`.doc`, `.docx`)
- Excel files (`.xls`, `.xlsx`)
- Text files (`.txt`)
- Images (`.jpg`, `.jpeg`, `.png`, `.gif`)

**Success Response:**

```json
{
  "success": true,
  "message": "Email sent successfully with attachments",
  "messageId": "unique-message-id",
  "recipient": "recipient@example.com",
  "attachmentCount": 2,
  "attachments": ["document.pdf", "image.jpg"]
}
```

**Error Response:**

```json
{
  "success": false,
  "error": "Error message description"
}
```

### Health Check

**GET** `/api/health`

Returns server status.

### Test Configuration

**GET** `/api/test-config`

Tests if email configuration is valid.

## Example Usage

### Using curl:

```bash
curl -X POST http://localhost:3000/api/send-email \
  -H "Content-Type: application/json" \
  -d '{
    "receiverEmail": "recipient@example.com",
    "message": "Hello from the Email API!",
    "subject": "Test Email"
  }'
```

### Using curl with Attachments:

```bash
curl -X POST http://localhost:3000/api/send-email-with-attachments \
  -F "receiverEmail=recipient@example.com" \
  -F "message=Please find the attached document." \
  -F "subject=Document Attachment" \
  -F "attachments=@/path/to/document.pdf" \
  -F "attachments=@/path/to/image.jpg"
```

### Using JavaScript (FormData for attachments):

```javascript
const sendEmailWithAttachments = async () => {
  try {
    const formData = new FormData();
    formData.append("receiverEmail", "recipient@example.com");
    formData.append("message", "Please find the attached files.");
    formData.append("subject", "Files Attached");

    // Add file attachments
    const fileInput = document.getElementById("fileInput");
    for (let file of fileInput.files) {
      formData.append("attachments", file);
    }

    const response = await fetch(
      "http://localhost:3000/api/send-email-with-attachments",
      {
        method: "POST",
        body: formData,
      }
    );

    const result = await response.json();
    console.log("Email sent:", result);
  } catch (error) {
    console.error("Error:", error);
  }
};
```

### Using JavaScript (fetch) - Basic Email:

```javascript
const sendEmail = async () => {
  try {
    const response = await fetch("http://localhost:3000/api/send-email", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        receiverEmail: "recipient@example.com",
        message: "Hello from the Email API!",
        subject: "Test Email",
      }),
    });

    const result = await response.json();
    console.log("Email sent:", result);
  } catch (error) {
    console.error("Error:", error);
  }
};
```

## File Upload Specifications

### Attachment Limits:

- **Maximum files per request:** 5
- **Maximum file size:** 10MB per file
- **Maximum total size:** 50MB per request

### Supported File Types:

| Type   | Extensions                      | MIME Types                                                                                      |
| ------ | ------------------------------- | ----------------------------------------------------------------------------------------------- |
| PDF    | `.pdf`                          | `application/pdf`                                                                               |
| Word   | `.doc`, `.docx`                 | `application/msword`, `application/vnd.openxmlformats-officedocument.wordprocessingml.document` |
| Excel  | `.xls`, `.xlsx`                 | `application/vnd.ms-excel`, `application/vnd.openxmlformats-officedocument.spreadsheetml.sheet` |
| Text   | `.txt`                          | `text/plain`                                                                                    |
| Images | `.jpg`, `.jpeg`, `.png`, `.gif` | `image/jpeg`, `image/png`, `image/gif`                                                          |

## Error Handling

The API handles various error scenarios:

**Basic Email Errors:**

- Invalid email format
- Missing required fields
- Authentication failures
- Connection issues
- SMTP configuration errors

**Attachment-Specific Errors:**

- File size exceeds 10MB limit
- Unsupported file types
- Too many files (max 5 per request)
- File upload failures
- Disk space issues

**Error Response Format:**

```json
{
  "success": false,
  "error": "Descriptive error message"
}
```

- Authentication failures
- Connection issues
- SMTP configuration errors

## Security Considerations

1. Keep your `.env` file secure and never commit it to version control
2. Use App Passwords for Gmail instead of your main password
3. Consider implementing rate limiting for production use
4. Add authentication/authorization if needed
5. Use HTTPS in production

## Development

For development with auto-restart on file changes:

```bash
npm install -g nodemon  # if not already installed
npm run dev
```

## License

MIT

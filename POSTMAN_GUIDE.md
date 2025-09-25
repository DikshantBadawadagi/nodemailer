# 📮 Postman Testing Guide for Email API with Attachments

This guide provides step-by-step instructions for testing the Email API using Postman, including both basic emails and emails with file attachments.

## 🚀 Quick Setup

### Prerequisites

- Postman installed on your computer
- Email API server running on `http://localhost:3000`
- Valid email credentials configured in `.env` file

---

## 📋 Collection Overview

Create a new Postman Collection called "**Email API Tests**" with the following requests:

1. **Health Check** (GET)
2. **Test Email Configuration** (GET)
3. **Send Basic Email** (POST)
4. **Send Email with Single Attachment** (POST)
5. **Send Email with Multiple Attachments** (POST)

---

## 🔧 Setting Up Requests

### 1. Health Check Request

**Method:** `GET`  
**URL:** `http://localhost:3000/api/health`

**Headers:** None required

**Expected Response:**

```json
{
  "success": true,
  "message": "Email API is running",
  "timestamp": "2025-09-26T10:30:00.000Z"
}
```

---

### 2. Test Email Configuration

**Method:** `GET`  
**URL:** `http://localhost:3000/api/test-config`

**Headers:** None required

**Expected Response:**

```json
{
  "success": true,
  "message": "Email configuration is valid"
}
```

---

### 3. Send Basic Email

**Method:** `POST`  
**URL:** `http://localhost:3000/api/send-email`

**Headers:**

```
Content-Type: application/json
```

**Body (raw JSON):**

```json
{
  "receiverEmail": "test@example.com",
  "message": "This is a test email from Postman!",
  "subject": "Test Email from API"
}
```

**Expected Response:**

```json
{
  "success": true,
  "message": "Email sent successfully",
  "messageId": "<unique-message-id>",
  "recipient": "test@example.com"
}
```

---

## 📎 Attachment Requests Setup

### 4. Send Email with Single Attachment

**Method:** `POST`  
**URL:** `http://localhost:3000/api/send-email-with-attachments`

**Headers:**

- Don't set `Content-Type` manually - Postman will set it automatically for form-data

**Body Type:** `form-data`

**Form Data Fields:**
| Key | Type | Value | Description |
|-----|------|-------|-------------|
| `receiverEmail` | Text | `test@example.com` | Recipient's email |
| `message` | Text | `Please find the attached document.` | Email message |
| `subject` | Text | `Document Attachment` | Email subject |
| `attachments` | File | Select a file (PDF, DOC, etc.) | File to attach |

**Step-by-step in Postman:**

1. Select **POST** method
2. Enter the URL
3. Go to **Body** tab
4. Select **form-data**
5. Add each field as shown in the table above
6. For the `attachments` field:
   - Set type to **File**
   - Click **Select Files** and choose your file

**Expected Response:**

```json
{
  "success": true,
  "message": "Email sent successfully with attachments",
  "messageId": "<unique-message-id>",
  "recipient": "test@example.com",
  "attachmentCount": 1,
  "attachments": ["document.pdf"]
}
```

---

### 5. Send Email with Multiple Attachments

**Method:** `POST`  
**URL:** `http://localhost:3000/api/send-email-with-attachments`

**Headers:** None (Postman handles form-data automatically)

**Body Type:** `form-data`

**Form Data Fields:**
| Key | Type | Value | Description |
|-----|------|-------|-------------|
| `receiverEmail` | Text | `test@example.com` | Recipient's email |
| `message` | Text | `Multiple files attached for your review.` | Email message |
| `subject` | Text | `Multiple Attachments` | Email subject |
| `attachments` | File | Select first file | First attachment |
| `attachments` | File | Select second file | Second attachment |
| `attachments` | File | Select third file | Third attachment (optional) |

**Important:** Use the same key name `attachments` for all files. Postman will handle the array automatically.

**Expected Response:**

```json
{
  "success": true,
  "message": "Email sent successfully with attachments",
  "messageId": "<unique-message-id>",
  "recipient": "test@example.com",
  "attachmentCount": 3,
  "attachments": ["document.pdf", "image.jpg", "spreadsheet.xlsx"]
}
```

---

## 🎯 Advanced Postman Features

### Setting Up Environment Variables

1. **Create Environment:**

   - Click gear icon → **Manage Environments**
   - Click **Add**
   - Name: `Email API Local`

2. **Add Variables:**

   ```
   Variable Name: api_base_url
   Initial Value: http://localhost:3000/api
   Current Value: http://localhost:3000/api

   Variable Name: test_email
   Initial Value: your-test-email@example.com
   Current Value: your-test-email@example.com
   ```

3. **Use Variables in Requests:**
   - URL: `{{api_base_url}}/send-email`
   - Body: `"receiverEmail": "{{test_email}}"`

### Setting Up Tests/Assertions

Add these to the **Tests** tab of your requests:

**For Health Check:**

```javascript
pm.test("Status code is 200", function () {
  pm.response.to.have.status(200);
});

pm.test("Response has success field", function () {
  const jsonData = pm.response.json();
  pm.expect(jsonData).to.have.property("success", true);
});
```

**For Email Sending:**

```javascript
pm.test("Status code is 200", function () {
  pm.response.to.have.status(200);
});

pm.test("Email sent successfully", function () {
  const jsonData = pm.response.json();
  pm.expect(jsonData.success).to.be.true;
  pm.expect(jsonData.messageId).to.exist;
});

pm.test("Response time is less than 10000ms", function () {
  pm.expect(pm.response.responseTime).to.be.below(10000);
});
```

**For Attachment Emails:**

```javascript
pm.test("Status code is 200", function () {
  pm.response.to.have.status(200);
});

pm.test("Email with attachments sent successfully", function () {
  const jsonData = pm.response.json();
  pm.expect(jsonData.success).to.be.true;
  pm.expect(jsonData.attachmentCount).to.be.above(0);
  pm.expect(jsonData.attachments).to.be.an("array");
});
```

---

## 🔍 Testing Different File Types

### Supported File Types for Testing:

| File Type | Extension              | Example Files to Test   |
| --------- | ---------------------- | ----------------------- |
| PDF       | `.pdf`                 | Manual.pdf, Invoice.pdf |
| Word      | `.doc`, `.docx`        | Report.docx, Letter.doc |
| Excel     | `.xls`, `.xlsx`        | Data.xlsx, Budget.xls   |
| Text      | `.txt`                 | Notes.txt, Config.txt   |
| Images    | `.jpg`, `.png`, `.gif` | Photo.jpg, Logo.png     |

### Creating Test Files:

If you don't have test files, create them:

1. **Create a simple PDF**: Use any word processor and "Save as PDF"
2. **Create test images**: Take a screenshot or use any image
3. **Create text file**: Use Notepad to create a `.txt` file
4. **Use sample-attachment.txt**: The file we created in your project

---

## ⚠️ Error Testing

### Test Error Scenarios:

1. **Missing Required Fields:**

   ```json
   {
     "receiverEmail": "test@example.com"
     // Missing "message" field
   }
   ```

   Expected: `400 Bad Request`

2. **Invalid Email Format:**

   ```json
   {
     "receiverEmail": "invalid-email",
     "message": "Test message"
   }
   ```

   Expected: `400 Bad Request`

3. **Unsupported File Type:**

   - Try attaching a `.exe` or `.zip` file
   - Expected: `500 Internal Server Error` with file type error

4. **File Too Large:**
   - Try attaching a file larger than 10MB
   - Expected: `500 Internal Server Error` with size limit error

---

## 📊 Collection Runner

### Running All Tests Together:

1. **Select Collection:** Click "Email API Tests"
2. **Click Runner:** Use Collection Runner
3. **Select Environment:** Choose "Email API Local"
4. **Run Collection:** Execute all requests in sequence

### Expected Results:

- ✅ Health Check: PASS
- ✅ Test Config: PASS
- ✅ Basic Email: PASS
- ✅ Single Attachment: PASS
- ✅ Multiple Attachments: PASS

---

## 🚨 Troubleshooting Common Issues

### Issue 1: Connection Refused

**Error:** `Error: connect ECONNREFUSED 127.0.0.1:3000`
**Solution:** Make sure your server is running with `npm start`

### Issue 2: Authentication Failed

**Error:** `"Authentication failed. Please check email credentials"`
**Solution:** Verify your `.env` file has correct Gmail credentials and App Password

### Issue 3: File Not Uploading

**Solution:**

- Make sure you select **File** type in form-data
- Check file is under 10MB
- Verify file type is supported

### Issue 4: Form-data Not Working

**Solution:**

- Don't set `Content-Type` header manually
- Let Postman handle multipart/form-data automatically
- Use **form-data** body type, not raw

---

## 📝 Quick Reference Card

### API Endpoints:

```
GET  /api/health                           → Server status
GET  /api/test-config                      → Test email config
POST /api/send-email                       → Basic email
POST /api/send-email-with-attachments      → Email with files
```

### Required Fields:

- **Basic Email:** `receiverEmail`, `message`
- **With Attachments:** `receiverEmail`, `message` + files

### Limits:

- **Max Files:** 5 per request
- **Max Size:** 10MB per file
- **Total Size:** 50MB per request

This guide should help you thoroughly test your email API using Postman! 🚀

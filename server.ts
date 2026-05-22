import express from "express";
import { createServer as createViteServer } from "vite";
import { GoogleSpreadsheet } from "google-spreadsheet";
import { JWT } from "google-auth-library";
import nodemailer from "nodemailer";
import PDFDocument from "pdfkit";
import dotenv from "dotenv";
import { getDatabase, enrollmentOperations, attendanceOperations, userOperations, checkpointDatabase } from "./lib/sqlite.js";

dotenv.config();

// Ensure data directory exists for SQLite
import fs from "fs";
import path from "path";
const dataDir = path.join(process.cwd(), 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

// Email transporter setup
let transporter: nodemailer.Transporter | null = null;

function initializeEmailTransporter() {
  if (process.env.EMAIL_USER && process.env.EMAIL_PASSWORD) {
    transporter = nodemailer.createTransport({
      service: process.env.EMAIL_SERVICE || "gmail",
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASSWORD,
      },
    });
  }
}

// Function to generate approval certificate PDF
function generateApprovalPDF(cadetName: string, status: 'approved' | 'rejected'): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: 'A4', margin: 50 });
    const chunks: Buffer[] = [];

    doc.on('data', (chunk: Buffer) => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    // Header
    doc.fontSize(24).font('Helvetica-Bold').text('NCC UNIT CERTIFICATE', { align: 'center' });
    doc.fontSize(14).font('Helvetica').text('SD Palghar NCC Unit | 3 Maharashtra Battalion', { align: 'center' });
    doc.moveDown(0.5);
    doc.moveTo(50, doc.y).lineTo(550, doc.y).stroke();
    doc.moveDown();

    if (status === 'approved') {
      // Approval Certificate
      doc.fontSize(18).font('Helvetica-Bold').fillColor('#22c55e').text('APPROVAL CERTIFICATE', { align: 'center' });
      doc.fillColor('#000000');
      doc.moveDown();

      doc.fontSize(12).font('Helvetica').text('This is to certify that', { align: 'center' });
      doc.moveDown(0.3);

      doc.fontSize(16).font('Helvetica-Bold').text(cadetName, { align: 'center' });
      doc.moveDown(0.5);

      doc.fontSize(12).font('Helvetica').text('has been successfully approved for enrollment in the SD Palghar NCC Unit.', { align: 'center' });
      doc.moveDown();

      doc.fontSize(11).font('Helvetica').text(
        `Approval Date: ${new Date().toLocaleDateString()}\n
Registration Status: APPROVED\n
Unit: 3 Maharashtra Battalion, Mumbai 'A'\n
Official Seal: SD Palghar NCC Unit`,
        { align: 'left' }
      );
    } else {
      // Rejection Notice
      doc.fontSize(18).font('Helvetica-Bold').fillColor('#ef4444').text('APPLICATION STATUS', { align: 'center' });
      doc.fillColor('#000000');
      doc.moveDown();

      doc.fontSize(12).font('Helvetica').text('Dear', { align: 'center' });
      doc.moveDown(0.2);

      doc.fontSize(14).font('Helvetica-Bold').text(cadetName, { align: 'center' });
      doc.moveDown(0.5);

      doc.fontSize(12).font('Helvetica').text(
        'Thank you for applying to the SD Palghar NCC Unit. Unfortunately, your application could not be approved at this time.',
        { align: 'center' }
      );
      doc.moveDown();

      doc.fontSize(11).font('Helvetica').text(
        `Status: REJECTED\n
Date: ${new Date().toLocaleDateString()}\n
Unit: 3 Maharashtra Battalion, Mumbai 'A'\n\n
You may reapply in the next enrollment cycle. For more information, please contact the unit office.`,
        { align: 'left' }
      );
    }

    doc.moveDown(2);
    doc.moveTo(50, doc.y).lineTo(550, doc.y).stroke();
    doc.moveDown();
    doc.fontSize(9).font('Helvetica').fillColor('#666666').text(
      'This is an automated certificate. For official verification, please contact the NCC Unit office.',
      { align: 'center' }
    );

    doc.end();
  });
}


async function startServer() {
  const app = express();
  const PORT = 3000;

  // Increase body size limit to handle base64 encoded images (50MB)
  app.use(express.json({ limit: '50mb' }));
  app.use(express.urlencoded({ limit: '50mb', extended: true }));

  // Initialize SQLite database
  try {
    getDatabase();
    console.log("SQLite database initialized at:", process.cwd() + '/data/ncc_portal.db');
  } catch (error) {
    console.error("Failed to initialize SQLite database:", error);
  }

  // Initialize email transporter
  initializeEmailTransporter();

  // Google Sheets Setup
  const SCOPES = [
    'https://www.googleapis.com/auth/spreadsheets',
    'https://www.googleapis.com/auth/drive.file',
  ];

  const jwt = new JWT({
    email: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
    key: process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
    scopes: SCOPES,
  });

  const doc = new GoogleSpreadsheet(process.env.GOOGLE_SHEET_ID || '', jwt);

  // API Routes
  app.post("/api/save-login", async (req, res) => {
    const { fullName, email, type } = req.body;

    try {
      if (!process.env.GOOGLE_SHEET_ID || !process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL || !process.env.GOOGLE_PRIVATE_KEY) {
        console.warn("Google Sheets credentials missing. Skipping save.");
        return res.status(200).json({ status: "skipped", message: "Credentials not configured" });
      }

      await doc.loadInfo();
      let sheet = doc.sheetsByTitle["Logins"];
      
      if (!sheet) {
        sheet = await doc.addSheet({ title: "Logins", headerValues: ["Timestamp", "Full Name", "Email", "Type"] });
      }

      await sheet.addRow({
        Timestamp: new Date().toLocaleString(),
        "Full Name": fullName || "N/A",
        Email: email,
        Type: type || "Login"
      });

      res.json({ status: "ok" });
    } catch (error: any) {
      console.error("Error saving to Google Sheets:", error);
      res.status(500).json({ status: "error", message: error.message });
    }
  });

  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  // Email API Endpoint
  app.post("/api/send-enrollment-status", async (req, res) => {
    const { cadetName, cadetEmail, status } = req.body;

    if (!cadetName || !cadetEmail || !status) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    if (!transporter) {
      console.warn("Email service not configured. Skipping email.");
      return res.status(200).json({ status: "skipped", message: "Email service not configured" });
    }

    try {
      const isApproved = status === 'approved';
      const subject = isApproved 
        ? '✅ Your NCC Registration Approved - SD Palghar Unit'
        : '❌ Your NCC Registration Status - SD Palghar Unit';
      
      const htmlContent = isApproved ? `
        <div style="font-family: Arial, sans-serif; background-color: #f0f9ff; padding: 40px; border-radius: 10px;">
          <div style="max-width: 600px; margin: 0 auto; background-color: white; padding: 40px; border-radius: 15px; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);">
            <h1 style="color: #1e3a8a; text-align: center; margin-bottom: 20px;">🎖️ Congratulations!</h1>
            
            <p style="font-size: 16px; color: #333; line-height: 1.6;">
              Dear <strong>${cadetName}</strong>,
            </p>
            
            <div style="background-color: #dcfce7; border-left: 5px solid #22c55e; padding: 20px; margin: 20px 0; border-radius: 5px;">
              <p style="font-size: 18px; color: #166534; margin: 0;">
                <strong>Your NCC Registration has been APPROVED! ✅</strong>
              </p>
            </div>
            
            <p style="font-size: 15px; color: #555; line-height: 1.8;">
              Welcome to the <strong>SD Palghar NCC Unit (3 Maharashtra Battalion)</strong>! 
              Your application has been successfully verified and approved by the unit administration.
            </p>
            
            <div style="background-color: #f3f4f6; padding: 20px; margin: 20px 0; border-radius: 8px;">
              <h3 style="color: #1e3a8a; margin-top: 0;">Next Steps:</h3>
              <ul style="color: #555; line-height: 2;">
                <li>Check your enrollment ID in the portal</li>
                <li>Download your registration documents</li>
                <li>Attend the orientation program (dates to be announced)</li>
                <li>Carry all required documents on the first day</li>
              </ul>
            </div>
            
            <p style="font-size: 14px; color: #888; margin-top: 30px; border-top: 1px solid #e5e7eb; padding-top: 20px;">
              If you have any questions, please contact the NCC Unit office.<br>
              <strong>SD Palghar NCC Unit</strong><br>
              Email: ncc@sdpalghar.edu.in
            </p>
          </div>
        </div>
      ` : `
        <div style="font-family: Arial, sans-serif; background-color: #fef2f2; padding: 40px; border-radius: 10px;">
          <div style="max-width: 600px; margin: 0 auto; background-color: white; padding: 40px; border-radius: 15px; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);">
            <h1 style="color: #7f1d1d; text-align: center; margin-bottom: 20px;">📬 Application Status Update</h1>
            
            <p style="font-size: 16px; color: #333; line-height: 1.6;">
              Dear <strong>${cadetName}</strong>,
            </p>
            
            <div style="background-color: #fee2e2; border-left: 5px solid #ef4444; padding: 20px; margin: 20px 0; border-radius: 5px;">
              <p style="font-size: 18px; color: #991b1b; margin: 0;">
                <strong>Your NCC Registration has been REJECTED ❌</strong>
              </p>
            </div>
            
            <p style="font-size: 15px; color: #555; line-height: 1.8;">
              Thank you for applying to the <strong>SD Palghar NCC Unit (3 Maharashtra Battalion)</strong>. 
              Unfortunately, your application could not be approved at this time.
            </p>
            
            <div style="background-color: #f3f4f6; padding: 20px; margin: 20px 0; border-radius: 8px;">
              <h3 style="color: #7f1d1d; margin-top: 0;">What You Can Do:</h3>
              <ul style="color: #555; line-height: 2;">
                <li>Review your submitted documents for completeness</li>
                <li>Contact the NCC Unit for specific feedback (if available)</li>
                <li>You may reapply in the next enrollment cycle</li>
              </ul>
            </div>
            
            <p style="font-size: 14px; color: #888; margin-top: 30px; border-top: 1px solid #e5e7eb; padding-top: 20px;">
              For more information, please contact the NCC Unit office.<br>
              <strong>SD Palghar NCC Unit</strong><br>
              Email: ncc@sdpalghar.edu.in
            </p>
          </div>
        </div>
      `;

      await transporter.sendMail({
        from: `${process.env.EMAIL_FROM_NAME || 'NCC Unit'} <${process.env.EMAIL_USER}>`,
        to: cadetEmail,
        subject: subject,
        html: htmlContent,
        attachments: [
          {
            filename: `NCC_${status}_Certificate_${cadetName.replace(/\s+/g, '_')}.pdf`,
            content: await generateApprovalPDF(cadetName, status),
            contentType: 'application/pdf'
          }
        ]
      });

      res.json({ status: "ok", message: "Email sent successfully with certificate" });
    } catch (error: any) {
      console.error("Error sending email:", error);
      res.status(500).json({ status: "error", message: error.message });
    }
  });

  // Enrollment Confirmation Email API Endpoint
  app.post("/api/send-enrollment-confirmation", async (req, res) => {
    const { cadetName, cadetEmail, enrollmentId, nccYear } = req.body;

    if (!cadetName || !cadetEmail) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    if (!transporter) {
      console.warn("Email service not configured. Skipping confirmation email.");
      return res.status(200).json({ status: "skipped", message: "Email service not configured" });
    }

    try {
      const htmlContent = `
        <div style="font-family: Arial, sans-serif; background-color: #f0f9ff; padding: 40px; border-radius: 10px;">
          <div style="max-width: 600px; margin: 0 auto; background-color: white; padding: 40px; border-radius: 15px; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);">
            <h1 style="color: #1e3a8a; text-align: center; margin-bottom: 20px;">📋 Enrollment Received!</h1>
            
            <p style="font-size: 16px; color: #333; line-height: 1.6;">
              Dear <strong>${cadetName}</strong>,
            </p>
            
            <div style="background-color: #dbeafe; border-left: 5px solid #3b82f6; padding: 20px; margin: 20px 0; border-radius: 5px;">
              <p style="font-size: 18px; color: #1e40af; margin: 0;">
                <strong>Your enrollment application has been received successfully! ✅</strong>
              </p>
            </div>
            
            <p style="font-size: 15px; color: #555; line-height: 1.8;">
              Thank you for applying to the <strong>SD Palghar NCC Unit (3 Maharashtra Battalion)</strong>. 
              Your application is now under review by our unit officers.
            </p>
            
            <div style="background-color: #f3f4f6; padding: 20px; margin: 20px 0; border-radius: 8px;">
              <h3 style="color: #1e3a8a; margin-top: 0;">Application Details:</h3>
              <ul style="color: #555; line-height: 2; list-style: none; padding: 0;">
                <li><strong>Name:</strong> ${cadetName}</li>
                <li><strong>Email:</strong> ${cadetEmail}</li>
                <li><strong>NCC Year:</strong> ${nccYear || 'N/A'}</li>
                <li><strong>Application ID:</strong> ${enrollmentId || 'N/A'}</li>
                <li><strong>Status:</strong> <span style="color: #f59e0b; font-weight: bold;">Pending Review</span></li>
              </ul>
            </div>
            
            <div style="background-color: #fef3c7; border-left: 5px solid #f59e0b; padding: 20px; margin: 20px 0; border-radius: 5px;">
              <h3 style="color: #92400e; margin-top: 0;">What Happens Next?</h3>
              <ol style="color: #555; line-height: 2;">
                <li>Our unit officers will review your documents</li>
                <li>You will receive an email notification once your application is processed</li>
                <li>If approved, you'll receive further instructions</li>
                <li>Processing typically takes 2-3 business days</li>
              </ol>
            </div>
            
            <p style="font-size: 15px; color: #555; line-height: 1.8;">
              You can check your application status anytime by logging into the portal at:
              <br>
              <a href="http://localhost:3000/dashboard" style="color: #3b82f6; text-decoration: none; font-weight: bold;">http://localhost:3000/dashboard</a>
            </p>
            
            <p style="font-size: 14px; color: #888; margin-top: 30px; border-top: 1px solid #e5e7eb; padding-top: 20px;">
              If you have any questions, please contact the NCC Unit office.<br>
              <strong>SD Palghar NCC Unit</strong><br>
              3 Maharashtra Battalion, Mumbai 'A'<br>
              Email: ncc@sdpalghar.edu.in
            </p>
          </div>
        </div>
      `;

      await transporter.sendMail({
        from: `${process.env.EMAIL_FROM_NAME || 'NCC Unit'} <${process.env.EMAIL_USER}>`,
        to: cadetEmail,
        subject: '📋 NCC Enrollment Confirmation - SD Palghar Unit',
        html: htmlContent
      });

      res.json({ status: "ok", message: "Confirmation email sent successfully" });
    } catch (error: any) {
      console.error("Error sending confirmation email:", error);
      res.status(500).json({ status: "error", message: error.message });
    }
  });

  // API endpoint to generate and download PDF
  app.post("/api/generate-certificate", async (req, res) => {
    const { cadetName, status } = req.body;

    if (!cadetName || !status) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    try {
      const pdfBuffer = await generateApprovalPDF(cadetName, status);
      
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename="NCC_${status}_Certificate_${cadetName.replace(/\s+/g, '_')}.pdf"`);
      res.send(pdfBuffer);
    } catch (error: any) {
      console.error("Error generating certificate:", error);
      res.status(500).json({ error: "Failed to generate certificate" });
    }
  });

  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", database: "SQLite connected" });
  });

  // Checkpoint API - force write WAL to main database file
  app.post("/api/checkpoint", (req, res) => {
    try {
      checkpointDatabase();
      res.json({ success: true, message: "Database checkpoint completed" });
    } catch (error: any) {
      console.error("Error during checkpoint:", error);
      res.status(500).json({ success: false, error: error.message });
    }
  });

  // ==================== SQLITE API ROUTES ====================

  // Applications API - Main endpoint for database dashboard
  app.get("/api/applications", (req, res) => {
    try {
      const enrollments = enrollmentOperations.getAll();
      res.json({ success: true, data: enrollments });
    } catch (error: any) {
      console.error("Error fetching applications:", error);
      res.status(500).json({ success: false, error: error.message });
    }
  });

  // Enrollments API
  app.get("/api/enrollments", (req, res) => {
    try {
      const enrollments = enrollmentOperations.getAll();
      res.json({ success: true, data: enrollments });
    } catch (error: any) {
      console.error("Error fetching enrollments:", error);
      res.status(500).json({ success: false, error: error.message });
    }
  });

  app.get("/api/enrollments/:email", (req, res) => {
    try {
      const enrollments = enrollmentOperations.getByEmail(req.params.email);
      res.json({ success: true, data: enrollments });
    } catch (error: any) {
      console.error("Error fetching enrollments:", error);
      res.status(500).json({ success: false, error: error.message });
    }
  });

  app.post("/api/enrollments", (req, res) => {
    try {
      const enrollment = req.body;
      console.log('📝 Received enrollment submission:', {
        id: enrollment.id,
        name: enrollment.full_name,
        email: enrollment.email,
        status: enrollment.status
      });
      
      const result = enrollmentOperations.create(enrollment);
      console.log('✅ Enrollment saved to database successfully:', result);
      
      res.json({ success: true, message: "Enrollment created successfully" });
    } catch (error: any) {
      console.error("❌ Error creating enrollment:", error);
      res.status(500).json({ success: false, error: error.message });
    }
  });

  app.patch("/api/enrollments/:id/status", (req, res) => {
    try {
      const { id } = req.params;
      const { status } = req.body;
      enrollmentOperations.updateStatus(id, status);
      res.json({ success: true, message: "Status updated" });
    } catch (error: any) {
      console.error("Error updating enrollment status:", error);
      res.status(500).json({ success: false, error: error.message });
    }
  });

  app.delete("/api/enrollments/:id", (req, res) => {
    try {
      const { id } = req.params;
      enrollmentOperations.delete(id);
      res.json({ success: true, message: "Enrollment deleted" });
    } catch (error: any) {
      console.error("Error deleting enrollment:", error);
      res.status(500).json({ success: false, error: error.message });
    }
  });

  // Attendance API
  app.get("/api/attendance", (req, res) => {
    try {
      const { date } = req.query;
      if (date) {
        const records = attendanceOperations.getByDate(date as string);
        res.json({ success: true, data: records });
      } else {
        const records = attendanceOperations.getAll();
        res.json({ success: true, data: records });
      }
    } catch (error: any) {
      console.error("Error fetching attendance:", error);
      res.status(500).json({ success: false, error: error.message });
    }
  });

  app.post("/api/attendance", (req, res) => {
    try {
      const records = req.body;
      if (Array.isArray(records)) {
        // Delete existing records for this date first
        if (records.length > 0) {
          attendanceOperations.deleteByDate(records[0].date);
        }
        // Insert new records
        for (const record of records) {
          attendanceOperations.create(record);
        }
        res.json({ success: true, message: "Attendance saved" });
      } else {
        attendanceOperations.create(records);
        res.json({ success: true, message: "Attendance record created" });
      }
    } catch (error: any) {
      console.error("Error saving attendance:", error);
      res.status(500).json({ success: false, error: error.message });
    }
  });

  // Users API
  app.get("/api/users", (req, res) => {
    try {
      const users = userOperations.getAll();
      res.json({ success: true, data: users });
    } catch (error: any) {
      console.error("Error fetching users:", error);
      res.status(500).json({ success: false, error: error.message });
    }
  });

  app.get("/api/users/:email", (req, res) => {
    try {
      const user = userOperations.findByEmail(req.params.email);
      res.json({ success: true, data: user });
    } catch (error: any) {
      console.error("Error fetching user:", error);
      res.status(500).json({ success: false, error: error.message });
    }
  });

  app.post("/api/users", (req, res) => {
    try {
      const user = req.body;
      userOperations.create(user);
      res.json({ success: true, message: "User created" });
    } catch (error: any) {
      console.error("Error creating user:", error);
      res.status(500).json({ success: false, error: error.message });
    }
  });

  // Sync API - for migrating from localStorage to SQLite
  app.post("/api/sync/enrollments", (req, res) => {
    try {
      const enrollments = req.body;
      if (Array.isArray(enrollments)) {
        for (const enrollment of enrollments) {
          try {
            enrollmentOperations.create(enrollment);
          } catch (e) {
            // Skip duplicates
            console.log("Skipping duplicate enrollment:", enrollment.id);
          }
        }
        res.json({ success: true, message: `Synced ${enrollments.length} enrollments` });
      } else {
        res.status(400).json({ success: false, error: "Expected array of enrollments" });
      }
    } catch (error: any) {
      console.error("Error syncing enrollments:", error);
      res.status(500).json({ success: false, error: error.message });
    }
  });

  // Debug: Log all incoming requests
  app.use((req, res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
    next();
  });

  // Serve static files including the public directory
  app.use(express.static("public"));
  
  // Vite middleware for development - ONLY for non-API routes
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    
    // Use Vite middleware only for non-API routes
    app.use((req, res, next) => {
      if (req.path.startsWith('/api/')) {
        return next();
      }
      return vite.middlewares(req, res, next);
    });
  } else {
    app.use(express.static("dist"));
    app.get("*", (req, res) => {
      res.sendFile("dist/index.html", { root: "." });
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();

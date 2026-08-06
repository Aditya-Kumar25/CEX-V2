import { type Request, type Response, type NextFunction } from "express";
import * as crypto from "crypto";
import nodemailer from "nodemailer";
import prisma from "../prisma/client.ts";

/**
 * Creates/configures the Nodemailer transporter.
 */
async function getTransporter() {
  const host = process.env["SMTP_HOST"];
  const port = process.env["SMTP_PORT"] ? parseInt(process.env["SMTP_PORT"]) : 587;
  const user = process.env["SMTP_USER"];
  const pass = process.env["SMTP_PASS"];

  if (host && user && pass) {
    return nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      auth: { user, pass },
    });
  }

  // Default fallback to Ethereal Email test account for development/debugging
  const testAccount = await nodemailer.createTestAccount();
  return nodemailer.createTransport({
    host: "smtp.ethereal.email",
    port: 587,
    secure: false,
    auth: {
      user: testAccount.user,
      pass: testAccount.pass,
    },
  });
}

/**
 * Generates and stores/sends a 6-digit OTP to the user's email using Nodemailer.
 */
export async function SendOTP(req: Request, res: Response, next: NextFunction) {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        success: false,
        msg: "Email is required",
      });
    }

    // Verify user exists in the system
    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        msg: "User not found in the records",
      });
    }

    // Generate a secure 6-digit OTP code (between 100000 and 999999)
    const otp = crypto.randomInt(100000, 1000000).toString();
    
    // Set expiry to 5 minutes from now
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000);

    // Upsert the OTP in the database
    await prisma.otp.upsert({
      where: { email },
      update: { 
        otp, 
        expiresAt, 
        userId: user.id 
      },
      create: { 
        userId: user.id, 
        email, 
        otp, 
        expiresAt 
      },
    });

    // Send the verification email using Nodemailer
    const transporter = await getTransporter();
    const fromAddress = process.env["SMTP_FROM"] || '"CEX Authentication" <no-reply@cex-v2.com>';

    const info = await transporter.sendMail({
      from: fromAddress,
      to: email,
      subject: "Your OTP Verification Code",
      text: `Hello ${user.username || "User"},\n\nYour OTP code for verification is: ${otp}\n\nThis code is valid for 5 minutes.\n\nBest regards,\nCEX V2 Team`,
      html: `
        <div style="font-family: Arial, sans-serif; padding: 20px; color: #333;">
          <h2 style="color: #4F46E5;">Email Verification</h2>
          <p>Hello <strong>${user.username || "User"}</strong>,</p>
          <p>Your OTP code for email verification is:</p>
          <div style="background-color: #f4f4f4; padding: 15px; font-size: 24px; font-weight: bold; letter-spacing: 2px; text-align: center; border-radius: 5px; margin: 20px 0;">
            ${otp}
          </div>
          <p>This code is valid for <strong>5 minutes</strong>.</p>
          <hr style="border: 0; border-top: 1px solid #eee; margin: 20px 0;" />
          <p style="font-size: 12px; color: #777;">If you did not request this code, you can safely ignore this email.</p>
        </div>
      `,
    });

    const previewUrl = nodemailer.getTestMessageUrl(info);
    if (previewUrl) {
      console.log(`[Nodemailer] Test email sent. Preview URL: ${previewUrl}`);
    } else {
      console.log(`[Nodemailer] Email sent successfully to ${email}`);
    }

    return res.status(200).json({
      success: true,
      msg: "OTP sent successfully via email",
      ...(previewUrl ? { previewUrl } : {}),
      ...(process.env["NODE_ENV"] !== "production" ? { otp } : {}),
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Verifies the OTP code sent to the user's email.
 * If valid, marks the user as verified and deletes the OTP record.
 */
export async function VerifyOTP(req: Request, res: Response, next: NextFunction) {
  try {
    const { email, otp } = req.body;

    if (!email || !otp) {
      return res.status(400).json({
        success: false,
        msg: "Email and OTP code are required",
      });
    }

    // Retrieve the active OTP record for the email
    const otpRecord = await prisma.otp.findUnique({
      where: { email },
    });

    if (!otpRecord) {
      return res.status(400).json({
        success: false,
        msg: "Invalid OTP request or code not found",
      });
    }

    // Check if the OTP has expired
    if (new Date() > otpRecord.expiresAt) {
      // Clean up the expired OTP record
      await prisma.otp.delete({ where: { email } }).catch(() => {});
      return res.status(400).json({
        success: false,
        msg: "OTP code has expired",
      });
    }

    // Verify correctness of OTP
    if (otpRecord.otp !== otp.toString().trim()) {
      return res.status(400).json({
        success: false,
        msg: "Incorrect OTP code",
      });
    }

    // Update user to verified and remove the OTP record in a transaction
    await prisma.$transaction([
      prisma.user.update({
        where: { id: otpRecord.userId },
        data: { isVerified: true },
      }),
      prisma.otp.delete({
        where: { email },
      }),
    ]);

    return res.status(200).json({
      success: true,
      msg: "Email address verified successfully",
    });
  } catch (error) {
    next(error);
  }
}

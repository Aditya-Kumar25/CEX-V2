import { type Request, type Response, type NextFunction } from "express";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import prisma from "../prisma/client.ts";
import crypto from "crypto";

export async function Loging(req: Request, res: Response, next: NextFunction) {
  try {
    const { email, password } = req.body;

    const exists = await prisma.user.findUnique({
      where: {
        email,
      },
    });

    if (!exists) {
      return res.status(404).json({
        msg: "User not Found in the records",
      });
    }

    const pcheck = await bcrypt.compare(password, exists.passwordHash);
    if (!pcheck) {
      return res.status(401).json({
        success: false,
        msg: "Password not matched",
      });
    }

    if (!process.env.JWT_SECRET) {
      throw new Error("JWT_SECRET is not defined");
    }
    const accesstoken = await jwt.sign(
      {
        id: exists.id,
        email: exists.email,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "15m",
      },
    );

    const refreshToken = crypto.randomBytes(64).toString("hex");

    const tokenHash = crypto
      .createHash("sha256")
      .update(refreshToken)
      .digest("hex");

    await prisma.refreshToken.create({
      data: {
        tokenHash,
        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
        userId: exists.id,

        deviceName: req.headers["sec-ch-ua-platform"]?.toString() ?? null,
        userAgent: req.headers["user-agent"] ?? null,
        ipAddress: req.ip ?? null,
      },
    });

    res.cookie("refreshToken", refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
        maxAge: 30 * 24 * 60 * 60 * 1000,
    });

    res.status(200).json({
      accesstoken,
      success: true,
      msg: "Login Successful",
    });
    
  } catch (error) {
    next(error);
  }
}

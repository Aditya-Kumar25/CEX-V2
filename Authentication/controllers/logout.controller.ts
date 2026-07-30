import prisma from "../prisma/client";
import crypto from "crypto";
import { type Request,type  Response, type NextFunction } from "express";

export async function logout(
    req: Request,
    res: Response,
    next: NextFunction
) {
    try {
        const refreshToken = req.cookies.refreshToken;

        if (!refreshToken) {
            return res.status(401).json({
                success: false,
                msg: "Refresh token not found",
            });
        }

        const tokenHash = crypto
            .createHash("sha256")
            .update(refreshToken)
            .digest("hex");

        const storedToken = await prisma.refreshToken.findUnique({
            where: {
                tokenHash,
            },
        });

        if (!storedToken) {
            res.clearCookie("refreshToken", {
                httpOnly: true,
                secure: process.env.NODE_ENV === "production",
                sameSite: "strict",
            });

            return res.status(401).json({
                success: false,
                msg: "Invalid refresh token",
            });
        }

        if (storedToken.revoked) {
            res.clearCookie("refreshToken", {
                httpOnly: true,
                secure: process.env.NODE_ENV === "production",
                sameSite: "strict",
            });

            return res.status(401).json({
                success: false,
                msg: "Refresh token already revoked",
            });
        }

        await prisma.refreshToken.update({
            where: {
                tokenHash,
            },
            data: {
                revoked: true,
            },
        });

        res.clearCookie("refreshToken", {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "strict",
        });

        return res.status(200).json({
            success: true,
            msg: "Logged out successfully",
        });
    } catch (error) {
        next(error);
    }
}
import prisma from "../prisma/client.ts";
import crypto from "crypto";
import { type Request, type Response, type NextFunction } from "express";

export async function Logout(
    req: Request,
    res: Response,
    next: NextFunction
) {
    try {
        const refresh = req.cookies.refreshToken;

        if(!refresh){
            return res.status(401).json({
                success:false,
                msg:"no token found"
            })
        }

        const hash = crypto
            .createHash("sha256")
            .update(refresh)
            .digest("hex");

        const userToken = await prisma.refreshToken.update({
    where: {
        tokenHash: hash,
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
        next(error)
    }
        
}
import prisma from "../prisma/client.ts";
import { type Request, type Response, type NextFunction } from "express";

export async function Getme(
    req: Request,
    res: Response,
    next: NextFunction
) {
    try {
        const user = await prisma.user.findUnique({
            where: {
                id: req.user.id,
            },
            select: {
                id: true,
                username: true,
                email: true,
                isVerified: true,
                isActive: true,
                createdAt: true,
                updatedAt: true,
            },
        });

        if (!user) {
            return res.status(404).json({
                success: false,
                msg: "User not found",
            });
        }

        return res.status(200).json({
            success: true,
            user,
        });
    } catch (error) {
        next(error);
    }
}
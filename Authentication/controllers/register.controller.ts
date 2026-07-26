import prisma from "../prisma/client.ts";
import bcrypt from "bcrypt";
import { type Request, type Response, type NextFunction } from "express";

export async function Register(
    req: Request,
    res: Response,
    next: NextFunction
) {
    try {
        const { username, email, password } = req.body;

        const hashed = await bcrypt.hash(password, 10);

        await prisma.user.create({
            data: {
                username,
                email,
                passwordHash: hashed,
            },
        });

        res.status(201).json({
            msg: "user created successfully",
        });

    } catch (error) {
        next(error);
    }
}
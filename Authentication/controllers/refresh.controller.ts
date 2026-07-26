import prisma from "../prisma/client.ts";
import crypto from "crypto";
import jwt from "jsonwebtoken";

import { type Request, type Response, type NextFunction } from "express";

export async function Refreshtoken(
    req: Request,
    res: Response,
    next: NextFunction
) { 
    try {
        const refreshToken = req.cookies.refreshToken;

        //check if we got a refresh token
        if(!refreshToken){
            return res.status(401).json({
                success:false,
                msg:"Refresh token missing"
            })
        }

        const hash = crypto
              .createHash("sha256")
              .update(refreshToken)
              .digest("hex");
        
        //match the refresh token from db
        const dbtoken = await prisma.refreshToken.findUnique({
                where: {
                    tokenHash:hash,
                },
                include: {
                    user: true,
                },
        });

        if (!dbtoken) {
            return res.status(401).json({
                success: false,
                msg: "Invalid refresh token",
            });
        }

        if(!dbtoken.user){
            return res.status(401).json({
                success:false

            })
        }

        if (!process.env.JWT_SECRET) {
            throw new Error("JWT_SECRET not found");
        }

        //if yes then generate a new accesstoken 
        const accessToken = jwt.sign(
            {
                id: dbtoken.user.id,
                email: dbtoken.user.email,
            },
            process.env.JWT_SECRET,
            {
                expiresIn: "15m",
            }
        );
        // send it as res
        res.status(201).json({
            success:true,
            accessToken,
            msg:"token refreshed successfully"
        })

    } catch (error) {
        next(error)   
    }
        
}
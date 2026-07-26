import {type Request , type Response , type NextFunction} from "express";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import prisma from "../prisma/client.ts";

export async function Loging(req:Request,res:Response,next:NextFunction) {
        const {email , password} = req.body;

        const exists = await prisma.user.findUnique({
            where:{
                email
            }
        })

        if(!exists){
            return res.status(404).json({
                msg:"User not Found in the records"
            })
        }

        const pcheck = await bcrypt.compare(password,exists.passwordHash)
        if(!pcheck){
            return res.status(401).json({
                success:false,
                msg:"Password not matched"
            })
        }

        const token = await jwt.sign({

        })

        res.status(200).json({
            token,
            success:true,
            msg:"Login Successful"
        })
}

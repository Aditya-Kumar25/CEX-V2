import {type Request , type Response , type NextFunction} from "express";
import jwt from "jsonwebtoken";



export async function AuthMiddlware(req: Request,
    res: Response,
    next: NextFunction
){
    
    try {
        const authHeader = req.header.authorization;
    if(!authHeader || !authHeader.startsWith("Bearer ")){
        return res.status(401).json({
            success:false,
            msg:"No authorization found"
        })
    }

    const token = authHeader.split(' ')[1];

    const decoded = await jwt.verify(token,process.env.JWT_SECRET);

    if(!decoded){
        return res.status(401).json({
            success:true,
            msg:"Token Match failed"
        })
    }

    req.user = decoded;

    next();
    } catch (error) {
        res.status(500).json({
            msg:"Internal Server error"
        })
    }
}
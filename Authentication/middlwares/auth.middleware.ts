import { type Request, type Response, type NextFunction } from "express";
import jwt, { type JwtPayload } from "jsonwebtoken";

interface AuthUser extends JwtPayload {
    id: string;
    email: string;
}

function isAuthUser(payload: string | JwtPayload): payload is AuthUser {
    return (
        typeof payload === "object" &&
        payload !== null &&
        "id" in payload &&
        "email" in payload
    );
}

export function AuthMiddleware(
    req: Request,
    res: Response,
    next: NextFunction
) {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                success: false,
                msg: "Authorization header missing",
            });
        }

        const [, token] = authHeader.split(" ");

        if (!token) {
            return res.status(401).json({
                success: false,
                msg: "Invalid authorization header",
            });
        }

        if (!process.env.JWT_SECRET) {
            throw new Error("JWT_SECRET is not defined");
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        if (!isAuthUser(decoded)) {
            return res.status(401).json({
                success: false,
                msg: "Invalid token payload",
            });
        }

        req.user = {
            id: decoded.id,
            email: decoded.email,
        };

        next();
    } catch (error) {
        return res.status(401).json({
            success: false,
            msg: "Invalid or expired token",
        });
    }
}
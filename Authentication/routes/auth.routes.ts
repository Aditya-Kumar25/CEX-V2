import express from "express";
import { Register } from "../controllers/register.controller.ts";
import { Loging } from "../controllers/login.controller.ts";
import { Refreshtoken } from "../controllers/refresh.controller.ts";
import { logout } from "../controllers/logout.controller.ts";
import { Getme } from "../controllers/getprofile.controller.ts";
import { AuthMiddleware } from "../middlwares/auth.middleware.ts";
import { SendOTP, VerifyOTP } from "../controllers/otp.controller.ts";

export const AuthRouter = express.Router();

AuthRouter.post("/register", Register);
AuthRouter.post("/login", Loging);
AuthRouter.post("/refresh", Refreshtoken);
AuthRouter.post("/logout", logout);
AuthRouter.get("/me", AuthMiddleware, Getme);

AuthRouter.post("/otp/send", SendOTP);
AuthRouter.post("/otp/verify", VerifyOTP);





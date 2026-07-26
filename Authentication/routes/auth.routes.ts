import express from "express";

export const AuthRouter = express.Router();

AuthRouter.post("/register")
AuthRouter.post("/login")
AuthRouter.post("/refresh")
AuthRouter.get("/me")




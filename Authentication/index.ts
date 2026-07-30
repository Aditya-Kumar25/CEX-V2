import express from "express"
import cookierParser from "cookie-parser"
import { AuthRouter } from "./routes/auth.routes";

const app = express();

app.use(express.json());

app.use(cookierParser());

app.use("app/v2/",AuthRouter);

app.listen(8083,()=>{
    console.log("Auth server started at http://127.0.0.1:8083")
})
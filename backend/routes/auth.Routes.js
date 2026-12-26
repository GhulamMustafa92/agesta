import express from "express"
import {registration,login,logout,googleLogin,adminLogin,me} from '../controller/auth.Controllers.js'
const authRouter = express.Router()

authRouter.post("/registration",registration)
authRouter.post("/login",login)
authRouter.get("/logout",logout)
authRouter.post("/googlelogin",googleLogin)
authRouter.post("/adminlogin",adminLogin)
authRouter.get("/me",me)
export default authRouter
import { Router } from "express";
import { loginValidator, registerValidator } from "../validators/auth.validators.js";
import {
    authRegisterController,
    authLoginController,
    authRefreshController,
    authMeController,
    authLogoutController
} from "../controller/auth.controller.js";
import { validateToken } from "../middlewares/auth.middewares.js";

const authroutes = Router();

/**
 * @POST /api/auth/register
 * @param req Express req
 * @param req.body = { email,name,password }
 * @response res.status = 201 (if successful)
 */
authroutes.post("/register", registerValidator, authRegisterController)

/**
 * @POST /api/auth/login
 * @param req Express req
 * @param req.body = { email,password }
 * @response res.status = 200 (if successful)
 */

authroutes.post("/login", loginValidator, authLoginController)


/**
 * @POST /api/auth/refresh
 * @param req Express req
 * @response res.status = 200 (if successful)
 */

authroutes.post("/refresh", authRefreshController)

/**
 * @POST /api/auth/logout
 * @description logout an user and blacklist the refreshToken
 * @param req express.Request
 * @param res express.Response  
 */

authroutes.post("/logout", authLogoutController)

/**
 * @GET /api/auth/me
 * @param req Express req
 * @response res.status = 200 (if successful)
 */

authroutes.get("/me", validateToken, authMeController)



export default authroutes;
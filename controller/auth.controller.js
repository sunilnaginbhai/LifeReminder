import bcrypt from "bcryptjs";
import {
    createAccessToken,
    createRefreshToken,
    ReadRefreshToken
} from "../utils/auth.utils.js";
import UserModel from "../model/auth.model.js";
import BlacklistModel from "../model/blacklist.model.js";

const refreshCookieOptions = {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 7 * 24 * 60 * 60 * 1000
};

/**
 * @description Register an user and save the data from req.body
* @param req express.Request
* @param req.body Object
* @param req.body.email String
* @param req.body.name String
* @param req.body.password String
 */

export const authRegisterController = async (req, res) => {
    const { name, email, password } = req.body;

    const isUserAlreadyExists = await UserModel.findOne({
        email
    })

    //If User Already Exist than give error
    if (isUserAlreadyExists) {
        return res.status(400).json({
            message: "User already exists with this email address",
            errors: [
                {
                    path: "email",
                    msg: "User already exists with this email address"
                }
            ]
        })
    }

    const user = await UserModel.create({
        email,
        name,
        passwordHash: await bcrypt.hash(password, 12)
    })


    const accessToken = createAccessToken({
        userId: user._id,
    })
    const refreshToken = createRefreshToken({
        userId: user._id,
    })

    res.cookie("refreshToken", refreshToken, refreshCookieOptions)

    await UserModel.findByIdAndUpdate(user._id, {
        refreshToken
    })

    res.status(201).json({
        message: "User Registered Successfully",
        data: {
            user: {
                email: user.email,
                name: user.name,
                id: user._id
            },
            accessToken
        }
    })
}

/**
 * @description Login an user and return accessToken and refreshToken
 * @param req express.Request
 * @param res express.Response
 * @param req.body Object
 * @param req.body.email String
 * @param req.body.password String
 */
export const authLoginController = async (req, res) => {
    const { email, password } = req.body;

    const user = await UserModel.findOne({
        email
    })

    if (!user) {
        return res.status(400).json({
            message: "Invalid email or password",
            errors: [
                {
                    path: "email",
                    msg: "Invalid email or password"
                }
            ]
        })
    }

    const isPasswordValid = await bcrypt.compare(password, user.passwordHash)

    if (!isPasswordValid) {
        return res.status(400).json({
            message: "Invalid email or password",
            errors: [
                {
                    path: "password",
                    msg: "Invalid email or password"
                }
            ]
        })
    }

    const accessToken = createAccessToken({
        userId: user._id,
    })
    const refreshToken = createRefreshToken({
        userId: user._id,
    })

    await UserModel.findByIdAndUpdate(user._id, {
        refreshToken
    })

    res.cookie("refreshToken", refreshToken, refreshCookieOptions)

    res.status(200).json({
        message: "User Logged In Successfully",
        data: {
            user: {
                email: user.email,
                name: user.name,
                id: user._id
            },
            accessToken
        }
    })

}

/**
 *@description Refresh the access token using the refresh token
 * @param req express.Request
 * @param res express.Response 
 */
export const authRefreshController = async (req, res) => {
    const refreshToken = req.cookies.refreshToken;
    if (!refreshToken) {

        return res.status(401).json({
            message: "Refresh token is required."
        })

    }

    try {

        const decoded = ReadRefreshToken(refreshToken)

        const { userId } = decoded

        const isBlacklisted = await BlacklistModel.exists({ token: refreshToken });
        if (isBlacklisted) {
            return res.status(401).json({
                message: "Invalid refresh token"
            })
        }

        const user = await UserModel.findById(userId)

        if (!user) {
            return res.status(401).json({
                message: "Invalid refresh token"
            })
        }

        if (refreshToken !== user.refreshToken) {
            await UserModel.findByIdAndUpdate(user._id, {
                refreshToken: null
            })

            return res.status(401).json({
                message: "Invalid refresh token"
            })
        }

        const accessToken = createAccessToken({ userId })

        const newRefreshToken = createRefreshToken({ userId })

        await UserModel.findByIdAndUpdate(user._id, {
            refreshToken: newRefreshToken
        })

        res.cookie("refreshToken", newRefreshToken, refreshCookieOptions)

        res.status(200).json({
            message: "Tokens rotated successfully.",
            data: {
                user: {
                    email: user.email,
                    name: user.name,
                    id: user._id
                },
                accessToken
            }
        })

    } catch (err) {
        return res.status(401).json({
            message: "Invalid refresh token"
        })
    }

}

/**
 * @description Get the logged in user details
 * @param req express.Request
 * @param res express.Response
 */

export const authMeController = async (req, res) => {
    const userId = req.user.userId

    const user = await UserModel.findById(userId)

    if (!user) {
        return res.status(404).json({
            message: "User not found"
        })
    }

    res.status(200).json({
        message: "User fetched successfully",
        data: {
            user: {
                email: user.email,
                name: user.name,
                id: user._id
            }
        }
    })
}


/**
 * @description Logout Controller 
 */

export const authLogoutController = async (req, res) => {
    const token = req.cookies.refreshToken;

    if (!token) {
        res.clearCookie("refreshToken", refreshCookieOptions);
        return res.status(200).json({
            message: "User logged out successfully."
        })
    }

    try {
        const decoded = ReadRefreshToken(token);
        const user = await UserModel.findById(decoded.userId);

        if (user && user.refreshToken === token) {
            await UserModel.findByIdAndUpdate(user._id, {
                refreshToken: null
            });

            await BlacklistModel.updateOne(
                { token },
                {
                    token,
                    expiresAt: new Date(decoded.exp * 1000)
                },
                { upsert: true }
            );
        }

        res.clearCookie("refreshToken", refreshCookieOptions);
        return res.status(200).json({
            message: "User logged out successfully."
        });
    } catch (error) {
        res.clearCookie("refreshToken", refreshCookieOptions);

        if (error.message === "Invalid refresh token") {
            return res.status(200).json({
                message: "User logged out successfully."
            });
        }

        return res.status(500).json({
            message: "An error occurred while logging out."
        });
    }
}
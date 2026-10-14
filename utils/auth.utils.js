import jwt from "jsonwebtoken";
import config from "../config/config.js";

export const createAccessToken = ({ userId }) => {
    const accessToken = jwt.sign({
        userId
    }, config.ACCESS_TOKEN_SECRET, { expiresIn: "15m" });
    return accessToken
}

export const ReadAccessToken = (accessToken) => {
    try {
        const decoded = jwt.verify(accessToken, config.ACCESS_TOKEN_SECRET);
        return decoded
    } catch (error) {
        throw new Error("Invalid access token");
    }
}

export const createRefreshToken = ({ userId }) => {
    const refreshToken = jwt.sign({
        userId
    }, config.REFRESH_TOKEN_SECRET, { expiresIn: "7d" })
    return refreshToken
}

export const ReadRefreshToken = (refreshToken) => {
    try {
        const decoded = jwt.verify(refreshToken, config.REFRESH_TOKEN_SECRET);
        return decoded
    } catch (error) {
        throw new Error("Invalid refresh token");
    }
}

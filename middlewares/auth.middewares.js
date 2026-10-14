import { ReadAccessToken } from "../utils/auth.utils.js";

export const validateToken = (req, res, next) => {
    const authorization = req.headers.authorization;
    const [scheme, token] = authorization?.split(" ") ?? [];

    if (scheme !== "Bearer" || !token) {
        return res.status(401).json({
            message: "A Bearer access token is required."
        })
    }

    try {
        const decoded = ReadAccessToken(token)
        req.user = decoded
        next()
    } catch (error) {
        return res.status(401).json({
            message: "Invalid or expired token."
        })
    }
}
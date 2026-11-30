import { type Request, type Response } from "express"
import createUserProfile from "../services/authService.js"
import { loginUser } from "../services/authService.js"

const ACCESS_TOKEN_COOKIE = "accessToken"
const cookieOptions = {
    httpOnly: true,
    sameSite: "strict" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/"
}

export const authController = async (req: Request, res: Response) => {

    const {name, email, password} = req.body
    const result = await createUserProfile(name, email, password)
    if (!result.success) {
        res.status(409).json(result)
        return
    }
    res.status(201).json(result)
}

export const loginController = async (req: Request, res: Response): Promise<void> => {
    const { email, password } = req.body ?? {}
    if (typeof email !== "string" || !email.trim() || typeof password !== "string" || !password) {
        res.status(400).json({ success: false, message: "Email and password are required" })
        return
    }

    const result = await loginUser(email, password)
    if (!result.success || !result.accessToken) {
        res.status(401).json({ success: false, message: result.message })
        return
    }

    res.cookie(ACCESS_TOKEN_COOKIE, result.accessToken, {
        ...cookieOptions,
        maxAge: 15 * 60 * 1000
    })
    res.status(200).json({
        success: true,
        message: result.message,
        user: result.user
    })
}

export const logoutController = (_req: Request, res: Response): void => {
    res.clearCookie(ACCESS_TOKEN_COOKIE, cookieOptions)
    res.status(200).json({ success: true, message: "Logged out successfully" })
}
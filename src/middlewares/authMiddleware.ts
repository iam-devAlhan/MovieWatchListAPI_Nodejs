import { type Request, type Response, type NextFunction } from "express";
import jwt from "jsonwebtoken"

export interface AuthRequest extends Request {
    user?: {
        id: number,
        role: string
    }
}

export const requireUserAuth = (req: AuthRequest, res: Response, next: NextFunction): void => {
    const token = req.cookies?.accessToken
    if (!token) {
        res.status(401).json({success: false, message: "User unauthorized!!"})
        return
    }
    
    const secret = process.env.JWT_SECRET
    if (!secret) {
        res.status(501).json({success: false, message: "Server Configuration Error"})
        return
    }

    try {
        const decoded = jwt.verify(token, secret) as {sub?: string, role?: string}
        const userId = Number(decoded?.sub)

        if (!decoded.sub || Number.isNaN(userId) || !decoded.role) {
            res.status(401).json({ success: false, message: "Invalid token payload" })
            return
        }

        req.user = { id: userId, role: decoded.role }
        next()

    } catch {
        res.status(400).json({success: false, message: "Invalid or Expired Token"})
    }
}
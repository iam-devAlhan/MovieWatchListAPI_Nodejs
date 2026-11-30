import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken"

export const hashPassword = async (password: string): Promise<string> => {
    const salt = await bcrypt.genSalt(10)
    const hashed_password = await bcrypt.hash(password, salt)
    return hashed_password
}

export const verifyPassword = async (password: string, hashed_password: string): Promise<boolean> => {
    const compared = await bcrypt.compare(password, hashed_password)
    return compared
}

export const get_access_token = (userId: number, role: string): string => {
    const secret = process.env.JWT_SECRET
    if (!secret) {
        throw new Error("JWT_SECRET is not configured")
    }

    return jwt.sign({ role }, secret, {
        subject: String(userId),
        expiresIn: "15m"
    })
}

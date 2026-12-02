import { get_access_token, hashPassword, verifyPassword } from "../auth/auth.js"
import { prisma } from "../config/db.js"
import { UserRole } from "@prisma/client"

interface CreateUserResult {
    success: boolean
    message: string,
    user? : {
        name: string,
        email: string,
        role: UserRole
    }
}

export default async function createUserProfile(name: string, email: string, password: string): Promise<CreateUserResult> {
    const normalizedEmail = email.trim().toLowerCase()
    const existingUser = await prisma.user.findUnique({
        where: {
            email: normalizedEmail
        },
        select: {id: true}
    })

    if (existingUser) {
        return {
            success: false,
            message: "Email Already Exists"
        }
    }

    const hashedPassword = await hashPassword(password)
    const newUser = await prisma.user.create({
        data: {
            name: name,
            email: normalizedEmail,
            password: hashedPassword,
            role: UserRole.MEMBER
        },
        select: {
            name: true,
            email: true,
            role: true
        }
    })

    const result: CreateUserResult = {
        success: true,
        message: "User Created Successfully",
        user: newUser
    }

    return result
}

interface LoginResult {
    success: boolean
    message: string
    accessToken?: string
    user?: {
        name: string
        email: string
        role: UserRole
    }
}

export async function loginUser(email: string, password: string): Promise<LoginResult> {
    const user = await prisma.user.findUnique({
        where: { email: email.trim().toLowerCase() }
    })

    if (!user || !(await verifyPassword(password, user.password))) {
        return {
            success: false,
            message: "Invalid email or password"
        }
    }

    return {
        success: true,
        message: "Login successful",
        accessToken: get_access_token(user.id, user.role),
        user: {
            name: user.name,
            email: user.email,
            role: user.role
        }
    }
}

export async function getUserProfile(userId: number) {
    return await prisma.user.findUnique({
        where: {
            id: userId
        },
        select: {
            id: true,
            name: true,
            email: true,
            role: true
        }
    })
}
import { type Request, type Response } from "express"

export const authController = (req: Request, res: Response) => {

    const {name, email, password} = req.body
    
    res.status(201).json({
        message: "User Registered Successfully"
    })
}
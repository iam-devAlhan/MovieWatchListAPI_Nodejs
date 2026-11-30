import express, {type Router} from 'express'
import { authController, loginController, logoutController } from '../controllers/authController.js'

const authRouter: Router = express.Router()

authRouter.post('/register', authController)
authRouter.post('/login', loginController)
authRouter.post('/logout', logoutController)

export default authRouter
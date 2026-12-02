import express, {type Router} from 'express'
import { authController, loginController, logoutController, getProfileController } from '../controllers/authController.js'
import { requireUserAuth } from '../middlewares/authMiddleware.js'

const authRouter: Router = express.Router()

authRouter.post('/register', authController)
authRouter.post('/login', loginController)
authRouter.post('/logout', logoutController)
authRouter.get("/me", requireUserAuth, getProfileController)

export default authRouter
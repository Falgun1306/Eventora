import { Router } from 'express'
import { checkHealth } from '../controller/health.controller.js'

export const healthRouter = Router()
healthRouter.get('/', checkHealth)

import { Router } from 'express';
import { billsController } from './bills.controller.js';
import { errorHandler } from '../../middlewares/error-handler.js';

export const billsRouter = Router()

billsRouter.get("/", billsController.index)
billsRouter.get("/:id", billsController.show)
billsRouter.post("/", billsController.save)
billsRouter.patch("/:id/archive", billsController.archive)

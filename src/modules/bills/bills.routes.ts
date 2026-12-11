import { Router } from 'express';
import { billsController } from './bills.controller.js';

export const billsRouter = Router()

billsRouter.get("/", billsController.index)
billsRouter.get("/:id", billsController.show)


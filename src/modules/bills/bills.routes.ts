import { Router } from 'express';
import { billsController } from './bills.controller.js';

export const billsRouter = Router()

billsRouter.get("/", billsController.index)
billsRouter.get("/:id", billsController.show)
billsRouter.post("/", billsController.save)
billsRouter.put("/:id/archive", billsController.archive)
billsRouter.delete("/:id", billsController.delete)
billsRouter.post("/:id/pay", billsController.pay)
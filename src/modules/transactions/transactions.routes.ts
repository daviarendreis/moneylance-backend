import { Router } from 'express';
import { transactionsController } from './transactions.controller.js';

export const transactionsRouter = Router()

transactionsRouter.get("/", transactionsController.index)
//transactionsRouter.get("/:id", transactionsController.show)
//transactionsRouter.post("/", transactionsController.save)
//transactionsRouter.delete("/:id", transactionsController.delete)
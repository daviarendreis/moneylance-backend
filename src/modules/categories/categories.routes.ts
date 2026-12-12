import { Router } from 'express';
import { categoriesController } from './categories.controller.js';

export const categoriesRouter = Router()

categoriesRouter.get("/", categoriesController.index)
//categoriesRouter.post("/", categoriesController.save)
//categoriesRouter.delete("/:id", categoriesController.delete)
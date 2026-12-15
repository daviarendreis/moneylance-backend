import "dotenv/config"
import express from "express";
import { billsRouter } from "./modules/bills/bills.routes.js";
import { errorHandler } from "./middlewares/error-handler.js";
import { categoriesRouter } from "./modules/categories/categories.routes.js";
import { transactionsRouter } from "./modules/transactions/transactions.routes.js";

const app = express()

app.use(express.json())

app.use("/bills", billsRouter)
app.use("/categories", categoriesRouter)
app.use("/transactions", transactionsRouter)

app.use(errorHandler)

const PORT = Number(process.env.PORT) || 3000
app.listen(PORT, () => console.log(`Servidor rodando em http://localhost:${PORT}`))
import "dotenv/config"
import express from "express";
import { billsRouter } from "./modules/bills/bills.routes.js";
import { errorHandler } from "./middlewares/error-handler.js";
import { categoriesRouter } from "./modules/categories/categories.routes.js";
import { transactionsRouter } from "./modules/transactions/transactions.routes.js";
import cors from "cors"

const app = express()

const CORS_ORIGINS = process.env.CORS_ORIGINS
if (!CORS_ORIGINS) {
    throw new Error("CORS_ORIGINS is not defined")
}

app.use(express.json())
app.use(cors({ origin: CORS_ORIGINS.split(",").map(origin => origin.trim()) }))

app.use("/bills", billsRouter)
app.use("/categories", categoriesRouter)
app.use("/transactions", transactionsRouter)

app.use(errorHandler)

const PORT = Number(process.env.PORT) || 3000
app.listen(PORT, () => console.log(`Servidor rodando em http://localhost:${PORT}`))
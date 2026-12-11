import type { Request, Response } from "express"
import { prisma } from "../../lib/prisma.js"

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

const USER_ID = process.env.USER_ID // TODO: replace with user from auth token

if (!USER_ID) {
    throw new Error("USER_ID is not defined")
}

export const billsController = {
    index: async (req: Request, res: Response) => {
        const bills = await prisma.bill.findMany({
            where: { userId: USER_ID, archivedAt: null },
            orderBy: { dueDate: "asc"}
        })

        if (!bills) {
            return res.status(404).json({ message: "Bill not found" })
        }
        res.json(bills)
    },

    show: async (req: Request, res: Response) => {
        const id = req.params.id

        if (typeof id !== "string" || !UUID_REGEX.test(id)) {
            return res.status(400).json({ message: "Invalid ID"})
        }

        const bill = await prisma.bill.findFirst({
            where: { id, userId: USER_ID }
        })

        if (!bill) {
            return res.status(404).json({ message: "Bill not found" })
        }

        res.json(bill)
    }
}
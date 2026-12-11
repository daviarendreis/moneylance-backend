import type { Request, Response } from "express"
import { prisma } from "../../lib/prisma.js"

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/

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
    }, 

    save: async (req: Request, res: Response) => {
        const { title, dueDate, isRecurring} = req.body ?? {}

        const trimmedTitle = typeof title === "string" ? title.trim() : ""
        if (trimmedTitle.length === 0 || trimmedTitle.length > 100) {
                return res.status(400).json({ message: "title is required (max 100 characters)"})
        }

        if (typeof dueDate !== "string" || !DATE_REGEX.test(dueDate)) {
            return res.status(400).json({ message: "dueDate must be a valid date (YYYY-MM-DD)"})
        }

        if ((isRecurring !== undefined && typeof isRecurring !== "boolean")) {
            return res.status(400).json({ message: "isRecurring must be of type boolean or undefined"})
        }

        const date = new Date(dueDate)
        if (isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== dueDate) {
            return res.status(400).json({ message: "dueDate must be a valid date (YYYY-MM-DD)"})
        }

        const bill = await prisma.bill.create({
            data: {
                title: trimmedTitle,
                dueDate: date,
                isRecurring: isRecurring ?? false,
                userId: USER_ID
            }
        })

        res.status(201).json(bill)
    }
}
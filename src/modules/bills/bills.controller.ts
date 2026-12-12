import type { Request, Response } from "express"
import { prisma } from "../../lib/prisma.js"
import { isValidUuid, parseDate } from "../../shared/validators.js"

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

        res.json(bills)
    },

    show: async (req: Request, res: Response) => {
        const id = req.params.id

        if (!isValidUuid(id)) {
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

        if ((isRecurring !== undefined && typeof isRecurring !== "boolean")) {
            return res.status(400).json({ message: "isRecurring must be of type boolean or undefined"})
        }

        const date = parseDate(dueDate)

        if (date === null ) {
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
    },

    archive: async (req: Request, res: Response) => {
        const { id } = req.params

        if (!isValidUuid(id)) {
            return res.status(400).json({ message: "Invalid ID"})
        }

        const bill = await prisma.bill.findFirst({
            where: { id, userId: USER_ID }
        })

        if (!bill) {
            return res.status(404).json({ message: "Bill not found" })
        }

        if (bill.archivedAt) {
            return res.json(bill)
        }

        const archived = await prisma.bill.update({
            where: { id },
            data: { archivedAt: new Date() }
        })

        return res.json(archived)
    }, 

    delete: async (req: Request, res: Response) => {
        const { id } = req.params

        if (!isValidUuid(id)) {
            return res.status(400).json({ message: "Invalid ID"})
        }

        const bill = await prisma.bill.findFirst({
            where: { id, userId: USER_ID }
        })

        if (!bill) {
            return res.status(404).json({ message: "Bill not found" })
        }

        const transactionsCount = await prisma.transaction.count({
            where: { billId: id }
        })

        if (transactionsCount > 0) {
            return res.status(409).json({ message: "This bill cannot be deleted because it already has recorded transactions. Try archiving it."})
        }

        await prisma.bill.delete({
            where: {id, userId: USER_ID}
        })

        res.status(204).send()
    }
}
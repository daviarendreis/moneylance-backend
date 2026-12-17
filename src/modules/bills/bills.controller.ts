import type { Request, Response } from "express"
import { prisma } from "../../lib/prisma.js"
import { isValidUuid, parseAmount, parseDate, parseMonth, parseText } from "../../shared/validators.js"
import { getCurrentUser } from "../../lib/current-user.js"
import { getCurrentMonth } from "../../shared/dates.js"

const USER_ID = getCurrentUser()

export const billsController = {
    index: async (req: Request, res: Response) => {

        const month = getCurrentMonth()

        const bills = await prisma.bill.findMany({
            where: { userId: USER_ID, archivedAt: null },
            orderBy: { dueDate: "asc"},
            include: {
                transactions: {
                    where: {
                        OR: [
                            { referenceMonth: month },
                            { bill: { isRecurring: false } }
                        ]
                    },
                    select: { amount: true }
                }
            }
        })

        const result = bills.map(({ transactions, ...bill }) => ({
            ...bill,
            isPaid: transactions.length > 0,
            paidAmount: transactions[0]?.amount ?? null
            }))

        res.json(result)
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

        const trimmedTitle = parseText( title, 100)
        if (trimmedTitle === null) { 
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
    }, 

    pay: async (req: Request, res: Response) => {
        const { id } = req.params
        const { amount, categoryId, referenceMonth, transactionDate } = req.body ?? {}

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
           return res.status(409).json({ message: "Archived bills cannot be paid" })
        }

        if (!isValidUuid(categoryId)) {
            return res.status(400).json({ message: "Invalid categoryId"})
        }

        const parsedAmount = parseAmount(amount)
        if (parsedAmount === null) {
            return res.status(400).json({ message: "amount must be a positive number with up to 2 decimal places"})
        }

        const category = await prisma.category.findFirst({
            where: { id: categoryId, userId: USER_ID}
        })
        if (!category) {
            return res.status(404).json({ message: "Category not found"})
        }
        if (category.type !== "expense" && category.type !== "both") {
            return res.status(400).json({ message: "Category must be of type expense or both"})
        }

        const date = parseDate(transactionDate)
        if (transactionDate !== undefined && date === null) {
            return res.status(400).json({ message: "transactionDate must be a valid date (YYYY-MM-DD)" })
        }

        const parsedMonth = parseMonth(referenceMonth)
        if ( parsedMonth === null ) {
            return res.status(400).json({ message: "referenceMonth must be a valid month (YYYY-MM)" })
        }

        const existsPayment = await prisma.transaction.findFirst({
            where: bill.isRecurring? 
                { referenceMonth: parsedMonth, billId: id} :
                { billId: id }
        })

        if (existsPayment) {
            return res.status(409).json({ message: "This bill has already been paid"})
        }


        const transaction = await prisma.transaction.create({
            data: {
                description: bill.title,
                amount: parsedAmount,
                type: "expense",
                categoryId: categoryId,
                billId: id,
                referenceMonth: parsedMonth,
                userId: USER_ID,
                ...(date !== null ? { transactionDate: date } : {})
            }
        })

        res.status(201).json(transaction)
    }
}
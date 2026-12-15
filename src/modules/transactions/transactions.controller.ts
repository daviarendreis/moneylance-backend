import type { Request, Response } from "express";
import { prisma } from "../../lib/prisma.js";
import { getCurrentUser } from "../../lib/current-user.js";
import { isValidUuid, parseAmount, parseDate, parseText } from "../../shared/validators.js";

const USER_ID = getCurrentUser();
const TRANSACTION_TYPES = ["income", "expense"]
const INCLUDE_CATEGORY = {
  category: { select: { name: true, iconName: true, type: true } }
}

export const transactionsController = {
  index: async (req: Request, res: Response) => {
    const transactions = await prisma.transaction.findMany({
      where: { userId: USER_ID },
      orderBy: [{ transactionDate: "desc" }, { createdAt: "desc" }],
      include: INCLUDE_CATEGORY,
    });
    res.json(transactions);
  },

  show: async (req: Request, res: Response) => {
    const id = req.params.id

    if (!isValidUuid(id)) {
        return res.status(400).json({ message: "Invalid ID"})
    }

    const transaction = await prisma.transaction.findFirst({
        where: { id, userId: USER_ID },
        include: INCLUDE_CATEGORY
    })

    if (!transaction) {
        return res.status(404).json({ message: "Transaction not found" })
    }

    res.json(transaction)
  },

  save: async (req: Request, res: Response) => {
    const { description, amount, type, transactionDate, categoryId } = req.body ?? {}

    const trimmedDescription = parseText(description, 255)
    if (trimmedDescription === null) {
      return res.status(400).json({ message: "description is required (max 255 characters)"})
    }

    if (!isValidUuid(categoryId)) {
      return res.status(400).json({ message: "Invalid categoryId"})
    }

    if (!TRANSACTION_TYPES.includes(type)) {
      return res.status(400).json({ message: `type must be one of: ${TRANSACTION_TYPES.join(", ")}`})
    }

    const date = parseDate(transactionDate)
    if (transactionDate !== undefined && date === null) {
      return res.status(400).json({ message: "transactionDate must be a valid date (YYYY-MM-DD)" })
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
    if (category.type !== type && category.type !== "both") {
      return res.status(400).json({ message: "The category type cannot be different from the transaction type."})
    }

    const transaction = await prisma.transaction.create({
      data: {
        description: trimmedDescription,
        amount: parsedAmount,
        type,
        userId: USER_ID,
        categoryId,
        ...(date !== null ? { transactionDate: date } : {})
      }
    })

    res.status(201).json(transaction)
  }, 

  delete: async (req: Request, res: Response) => {
    const { id } = req.params
    
    if (!isValidUuid(id)) {
        return res.status(400).json({ message: "Invalid ID"})
    }

    const transaction = await prisma.transaction.findFirst({
        where: { id, userId: USER_ID }
    })

    if (!transaction) {
        return res.status(404).json({ message: "Transaction not found" })
    }

    await prisma.transaction.delete({
        where: {id, userId: USER_ID}
    })

    res.status(204).send()
  }
};

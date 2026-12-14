import type { Request, Response } from "express"
import { prisma } from "../../lib/prisma.js"
import { getCurrentUser } from "../../lib/current-user.js"
import { isValidUuid, parseText } from "../../shared/validators.js"

const USER_ID = getCurrentUser()
const CATEGORY_TYPES = ["income", "expense", "both"]

export const categoriesController = {
    index: async (req: Request, res: Response) => {
        const categories = await prisma.category.findMany({
            where: { userId: USER_ID },
            orderBy: { name: "asc" }
        })

        res.json(categories)
    },

    save: async (req: Request, res: Response) => {
        const { name, iconName, type } = req.body ?? {}

        const trimmedName = parseText(name, 100)
        if (trimmedName === null) {
            return res.status(400).json({ message: "name is required (max 100 characters)"})
        }

        const trimmedIconName = parseText(iconName, 30)
        if (trimmedIconName === null) {
            return res.status(400).json({ message: "iconName is required (max 30 characters)"})
        }

        if (!CATEGORY_TYPES.includes(type)) {
            return res.status(400).json({ message: `type must be one of: ${CATEGORY_TYPES.join(", ")}`})
        }

        const category = await prisma.category.create({
            data: {
                name: trimmedName,
                iconName: trimmedIconName,
                type,
                userId: USER_ID
            }
        })

        res.status(201).json(category)
    }, 

    delete: async (req: Request, res: Response) => {
        const { id } = req.params
        
        if (!isValidUuid(id)) {
            return res.status(400).json({ message: "Invalid ID"})
        }

        const category = await prisma.category.findFirst({
            where: { id, userId: USER_ID }
        })

        if (!category) {
            return res.status(404).json({ message: "Category not found" })
        }

        const transactionsCount = await prisma.transaction.count({
            where: { categoryId: id }
        })

        if (transactionsCount > 0) {
            return res.status(409).json({ message: "This category cannot be deleted because it has recorded transactions."})
        }

        await prisma.category.delete({
            where: {id, userId: USER_ID}
        })

        res.status(204).send()
}
}
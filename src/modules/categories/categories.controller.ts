import type { Request, Response } from "express"
import { prisma } from "../../lib/prisma.js"
import { getCurrentUser } from "../../lib/current-user.js"

const USER_ID = getCurrentUser()

export const categoriesController = {
    index: async (req: Request, res: Response) => {
        const categories = await prisma.category.findMany({
            where: { userId: USER_ID },
            orderBy: { name: "asc" }
        })

        res.json(categories)
    }
}
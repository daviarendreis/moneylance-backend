import type { Request, Response } from "express";
import { prisma } from "../../lib/prisma.js";
import { getCurrentUser } from "../../lib/current-user.js";
import { isValidUuid, parseText } from "../../shared/validators.js";

const USER_ID = getCurrentUser();

export const transactionsController = {
  index: async (req: Request, res: Response) => {
    const transactions = await prisma.transaction.findMany({
      where: { userId: USER_ID },
      orderBy: [{ transactionDate: "desc" }, { createdAt: "desc" }],
      include: {
        category: {
          select: {
            name: true,
            iconName: true,
            type: true,
          },
        },
      },
    });
    res.json(transactions);
  },
};

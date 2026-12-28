import type { Request, Response, NextFunction } from "express"
import { Prisma } from "../generated/prisma/client.js"

export function errorHandler (err: unknown, req: Request, res: Response, next: NextFunction) {
    if ( err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
        return res.status(409).json({ message: "Resource already exists" })
    }
    console.error(err)
    res.status(500).json({ message: "Internal server error" })
}
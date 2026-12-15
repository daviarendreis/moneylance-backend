import "dotenv/config"
import { prisma } from "../src/lib/prisma.js"
import { getCurrentUser } from "../src/lib/current-user.js"

const USER_ID = getCurrentUser()

async function main() {
    await prisma.user.upsert({
        where: { email: "teste@moneylance.dev" },  // como encontrar o registro (campo único)
        update: {},                                 // o que mudar se ele JÁ existir
        create: {                                   // o que criar se ele NÃO existir
            id: USER_ID,
            name: "Usuário de teste",
            email: "teste@moneylance.dev",
            passwordHash: "seed"
        }
    })

    await prisma.category.createMany({
        data: [
            {
                name: "Mercado",
                iconName: "cart",
                type: "expense",
                userId: USER_ID
            }, {
                name: "Salário",
                iconName: "wallet",
                type: "income",
                userId: USER_ID
            }, {
                name: "Venda",
                iconName: "tag",
                type: "income",
                userId: USER_ID
            }, {
                name: "Transporte",
                iconName: "bus",
                type: "expense",
                userId: USER_ID
            }, {
                name: "Conforto",
                iconName: "sofa",
                type: "expense",
                userId: USER_ID
            }, {
                name: "Moradia",
                iconName: "house",
                type: "expense",
                userId: USER_ID
            }, {
                name: "Contas da casa",
                iconName: "bolt",
                type: "expense",
                userId: USER_ID
            }, {
                name: "Alimentação fora",
                iconName: "utensils",
                type: "expense",
                userId: USER_ID
            }, {
                name: "Saúde",
                iconName: "health",
                type: "expense",
                userId: USER_ID
            }, {
                name: "Lazer",
                iconName: "ticket",
                type: "expense",
                userId: USER_ID
            }, {
                name: "Outros",
                iconName: "dots",
                type: "both",
                userId: USER_ID
            }
        ],
        skipDuplicates: true
    })
}

main()
  .catch((error) => {
    console.error(error)
    process.exit(1)
  })
  .finally(() => prisma.$disconnect())
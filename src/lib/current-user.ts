
const USER_ID = process.env.USER_ID // TODO: replace with user from auth token

export function getCurrentUser() {
    if (!USER_ID) {
        throw new Error("USER_ID is not defined")
    }

    return USER_ID
}



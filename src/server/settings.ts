import { db } from "@/db/client"
import { settings } from "@/db/schema"



export const getBankSettings = async () => {
    const bankSettings = await db
                            .select()
                            .from(settings)

    return bankSettings[0] ?? null;
};

export type BankSettings = Awaited<ReturnType<typeof getBankSettings>>;
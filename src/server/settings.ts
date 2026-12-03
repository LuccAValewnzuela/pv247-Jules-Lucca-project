import { db } from "@/db/client"
import { settings } from "@/db/schema"



export const getBankSettings = async () => {
    const bankSettings = await db
                            .select()
                            .from(settings)

    if(!bankSettings) return null;
    return bankSettings[0];
};

export type BankSettings = Awaited<ReturnType<typeof getBankSettings>>;
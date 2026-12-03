import z from "zod";
const IBAN_REGEX = /^[A-Z]{2}[0-9]{2}[A-Z0-9]{11,30}$/;

export const bankSettingsFormSchema = z.object({
    businessName: z.string(),
    iban: z.string().regex(IBAN_REGEX, "IBAN must be valid"),
    bankAccount: z.string().nullable(),
    bankName: z.string().nullable(),
});

export type BankSettingsFormValues = z.infer<typeof bankSettingsFormSchema>;
export type BankSettingsFieldError = Partial<Record<keyof BankSettingsFormValues, string[]>>;
export type BankSettingsActionState = { errors?: BankSettingsFieldError; message?: string; success?: boolean; };

export const iniitalBankSettingsActionState: BankSettingsActionState = {};
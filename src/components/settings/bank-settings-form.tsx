'use client';

import { BankSettingsActionState, iniitalBankSettingsActionState } from "@/lib/settings"
import { createOrUpdateBankSettings } from "@/server/settings-actions"
import { useActionState } from "react"
import { Field, FieldLabel } from "../ui/field";
import { Input } from "../ui/input";
import { FieldError, FormAlert } from "../ui/field-error";
import { Button } from "../ui/button";
import { Settings } from "@/db/schema";

type BankSettingsFormProps = {
    settings?: Settings
};

export const BankSettingsForm = ({ settings } : BankSettingsFormProps) => {
    const [state, formAction, pending] = useActionState(createOrUpdateBankSettings, iniitalBankSettingsActionState);

    const ibanError = Boolean(state.errors?.iban?.length);

    return (
        <form
            action={formAction}
            className="flex flex-col gap-5"
        >
            {settings && (<Input type="hidden" name="id" value={settings.id} />)}

            <Field>
                <FieldLabel htmlFor="business-name">Business Name</FieldLabel>
                <Input id="business-name" name="businessName" type="text" required defaultValue={settings?.businessName} disabled={pending} />
            </Field>

            <Field>
                <FieldLabel htmlFor="iban">IBAN</FieldLabel>
                <Input id="iban" name="iban" type="text" required defaultValue={settings?.iban} disabled={pending} aria-invalid={ibanError} aria-describedby={ibanError ? 'iban-error' : undefined} />
                <FieldError id={ibanError ? 'iban-error' : undefined} messages={state.errors?.iban} />
            </Field>

            <Field>
                <FieldLabel htmlFor="bank-name">Bank Name</FieldLabel>
                <Input id="bank-name" name="bankName" type="text" defaultValue={settings?.bankName ?? undefined} disabled={pending} />
            </Field>

            <Field>
                <FieldLabel htmlFor="bank-account">Bank Account</FieldLabel>
                <Input id="bank-account" name="bankAccount" type="text" defaultValue={settings?.bankAccount ?? undefined} disabled={pending} />
            </Field>

            <FormAlert message={state.message} />

            <Button type="submit" disabled={pending}>
                {pending ? "Saving..." : "Save settings"}
            </Button>

        </form>
    );
}
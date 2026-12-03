import { requireTherapist } from "@/auth/session";
import { PageHeader } from "@/components/layout";
import { BankSettingsForm } from "@/components/settings/bank-settings-form";
import { Card, CardContent } from "@/components/ui/card";
import { Loader } from "@/components/ui/loader";
import { getBankSettings } from "@/server/settings";
import { Suspense } from "react";


const SettingsForm = async () => {
    await requireTherapist("/dashboard/settings");

    const bankSettings = await getBankSettings();
    
    return (
        <Card className="max-w-xl">
            <CardContent>
                <BankSettingsForm settings={bankSettings ?? undefined} />
            </CardContent>
        </Card>
    );
};


const SettingsPage = () => (
    <>
        <PageHeader title="Settings" />
        <Suspense fallback={<Loader />}>
            <SettingsForm />
        </Suspense>
    </>
);

export default SettingsPage;
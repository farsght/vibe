import { AudienceForm } from "@/components/FormBuilder";
import { getOptionsAction, submitAudienceAction, reloadOptionsAction } from "./actions";

export const dynamic = "force-dynamic"; // allow Upstash REST fetch at runtime

export default async function Page() {
  const options = await getOptionsAction();
  return (
    <main className="space-y-6">
      <h1 className="text-2xl font-semibold">Snapchat Audience Builder</h1>
      <AudienceForm
        initialOptions={options}
        onSubmitAction={submitAudienceAction}
        onReloadAction={reloadOptionsAction}
      />
    </main>
  );
}

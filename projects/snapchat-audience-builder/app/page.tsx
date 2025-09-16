import AudienceForm from "@/components/audience/AudienceForm"
import { getAudienceOptions, createAudienceAction } from "./actions"

export default async function Page() {
  const options = await getAudienceOptions()
  return (
    <div className="grid gap-6">
      <AudienceForm options={options} createAudienceAction={createAudienceAction} />
    </div>
  )
}

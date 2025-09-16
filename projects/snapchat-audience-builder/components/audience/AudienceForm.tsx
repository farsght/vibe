"use client"
import { useTransition, useMemo } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import { Switch } from '@/components/ui/switch'
import TargetingField from './TargetingField'
import { useAudienceStore } from '@/lib/state/audienceStore'
import type { AudienceOptions } from '@/app/actions'

export default function AudienceForm({ options, createAudienceAction }: { options: AudienceOptions; createAudienceAction: (fd: FormData) => Promise<any> }) {
  const store = useAudienceStore()
  const [isPending, startTransition] = useTransition()

  const regionOptions = useMemo(() => options.regions, [options])
  const interestOptions = useMemo(() => options.interests, [options])
  const demographicOptions = useMemo(() => options.demographics, [options])
  const deviceOptions = useMemo(() => options.devices, [options])

  return (
    <form
      action={(fd: FormData) => {
        // push state from store to form fields for server action
        fd.set('regions', JSON.stringify(store.regions))
        fd.set('interests', JSON.stringify(store.interests))
        fd.set('demographics', JSON.stringify(store.demographics))
        fd.set('devices', JSON.stringify(store.devices))
        fd.set('expand_reach', store.expand_reach ? 'on' : '')
        startTransition(async () => {
          await createAudienceAction(fd)
        })
      }}
      className="grid gap-6"
    >
      <div className="grid gap-2">
        <Label htmlFor="name">Audience name</Label>
        <Input id="name" name="name" required defaultValue={store.name} onChange={(e) => store.setName(e.target.value)} />
      </div>

      <Separator />

      <TargetingField label="Regions" selected={store.regions} onChange={store.setRegions} options={regionOptions} />
      <TargetingField label="Interests" selected={store.interests} onChange={store.setInterests} options={interestOptions} />
      <TargetingField label="Demographics" selected={store.demographics} onChange={store.setDemographics} options={demographicOptions} />
      <TargetingField label="Devices" selected={store.devices} onChange={store.setDevices} options={deviceOptions} />

      <div className="flex items-center gap-2">
        <Switch id="expand_reach" checked={store.expand_reach} onCheckedChange={store.setExpandReach} />
        <Label htmlFor="expand_reach">Expand reach</Label>
      </div>

      <div className="flex gap-2">
        <Button type="submit" disabled={isPending}>Create audience</Button>
      </div>
    </form>
  )
}

"use client"

import { useTransition, useState, useEffect } from "react"
import { useForm } from "react-hook-form"
import type { AudienceInput, OptionsResult } from "@/projects/vibe/app/action"
import { useAudienceStore } from "@/lib/zustand/formStore"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"

// Using the type exported directly from the project action module

type Props = {
  initialOptions: OptionsResult
  onSubmitAction: (input: AudienceInput) => Promise<any>
  onReloadAction: () => Promise<OptionsResult>
}

export function AudienceForm({ initialOptions, onSubmitAction, onReloadAction }: Props) {
  const [pending, startTransition] = useTransition()
  const { values, setValue, reset } = useAudienceStore()
  const { register, handleSubmit, setValue: setFormValue, watch } = useForm<AudienceInput>({
    defaultValues: values
  })
  const [serverResult, setServerResult] = useState<any>(null)
  const [options, setOptions] = useState<OptionsResult>(initialOptions)
  const [reloading, setReloading] = useState(false)

  // Ensure Selects always have non-empty values to satisfy radix Select.Item requirements
  useEffect(() => {
    if (!values.location && options.data.locations.length > 0) {
      const def = options.data.locations[0].code
      setValue({ ...values, location: def })
      setFormValue("location", def)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const onSubmit = (data: AudienceInput) => {
    setValue(data)
    startTransition(async () => {
      const res = await onSubmitAction(data)
      setServerResult(res)
    })
  }

  const handleReload = async () => {
    setReloading(true)
    try {
      const res = await onReloadAction()
      setOptions(res)
    } finally {
      setReloading(false)
    }
  }

  const meta = options.meta

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Snapchat Audience Builder</CardTitle>
            <CardDescription>Choose your targeting parameters</CardDescription>
          </div>
          <div className="flex items-center gap-2">
            <Button type="button" variant="outline" onClick={handleReload} disabled={reloading}>
              {reloading ? "Reloading..." : "Reload options"}
            </Button>
          </div>
        </div>
        <div className="mt-2 text-xs text-muted-foreground">
          Source: {meta.source.toUpperCase()} • Fetch time: {Math.round(meta.durationMs)}ms
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="location">Location</Label>
              <Select
                onValueChange={(v) => {
                  setFormValue("location", v as any)
                  setValue({ ...values, location: v })
                }}
                value={values.location || options.data.locations[0]?.code || ""}
              >
                <SelectTrigger id="location">
                  <SelectValue placeholder="Select a country" />
                </SelectTrigger>
                <SelectContent>
                  {options.data.locations.map((loc) => (
                    <SelectItem key={loc.code} value={loc.code}>
                      {loc.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="gender">Gender</Label>
              <Select
                onValueChange={(v) => {
                  const g = v === "any" ? undefined : (v as any)
                  setFormValue("gender", g)
                  setValue({ ...values, gender: g })
                }}
                value={values.gender ?? "any"}
              >
                <SelectTrigger id="gender">
                  <SelectValue placeholder="Any" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="any">Any</SelectItem>
                  {options.data.genders.map((g) => (
                    <SelectItem key={g} value={g}>
                      {g}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="ageMin">Age min</Label>
              <Input id="ageMin" type="number" defaultValue={values.ageRange[0]} {...register("ageRange.0", { valueAsNumber: true })} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="ageMax">Age max</Label>
              <Input id="ageMax" type="number" defaultValue={values.ageRange[1]} {...register("ageRange.1", { valueAsNumber: true })} />
            </div>
          </div>

          <Separator />

          <div className="space-y-2">
            <Label>Interests</Label>
            <div className="grid grid-cols-2 gap-2">
              {options.data.interests.map((i) => (
                <label key={i.id} className="flex items-center gap-2">
                  <Checkbox
                    checked={values.interests.includes(i.id)}
                    onCheckedChange={(checked) => {
                      const next = checked
                        ? [...values.interests, i.id]
                        : values.interests.filter((x) => x !== i.id)
                      const v = { ...values, interests: next }
                      setValue(v)
                      setFormValue("interests", next)
                    }}
                  />
                  <span className="text-sm">{i.name}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <Label>Languages</Label>
            <div className="grid grid-cols-3 gap-2">
              {options.data.languages.map((l) => (
                <label key={l.code} className="flex items-center gap-2">
                  <Checkbox
                    checked={values.languages.includes(l.code)}
                    onCheckedChange={(checked) => {
                      const next = checked
                        ? [...values.languages, l.code]
                        : values.languages.filter((x) => x !== l.code)
                      const v = { ...values, languages: next }
                      setValue(v)
                      setFormValue("languages", next)
                    }}
                  />
                  <span className="text-sm">{l.name}</span>
                </label>
              ))}
            </div>
          </div>

          <CardFooter className="px-0">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-3">
              <div className="text-xs text-muted-foreground sm:mr-auto">
                Source: {meta.source.toUpperCase()} • Fetch time: {Math.round(meta.durationMs)}ms
              </div>
              <div className="flex items-center gap-3">
                <Button type="submit" disabled={pending}>
                  {pending ? "Submitting..." : "Build audience"}
                </Button>
                <Button type="button" variant="outline" onClick={() => reset()}>
                  Reset
                </Button>
              </div>
            </div>
          </CardFooter>
        </form>

        {serverResult && (
          <pre className="rounded-md bg-muted p-3 text-xs">{JSON.stringify(serverResult, null, 2)}</pre>
        )}
      </CardContent>
    </Card>
  )
}
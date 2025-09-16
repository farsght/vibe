"use client"
import { Label } from '@/components/ui/label'
import OptionMultiSelect from './OptionMultiSelect'

export type Option = { id: number; name: string }

export default function TargetingField({ label, options, selected, onChange }: { label: string; options: Option[]; selected: number[]; onChange: (ids: number[]) => void }) {
  return (
    <div className="grid gap-2">
      <Label>{label}</Label>
      <OptionMultiSelect options={options} value={selected} onChange={onChange} />
    </div>
  )
}

"use client"
import { useMemo, useState } from 'react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { ScrollArea } from '@/components/ui/scroll-area'
import type { Option } from './TargetingField'

export default function OptionMultiSelect({ options, value, onChange }: { options: Option[]; value: number[]; onChange: (ids: number[]) => void }) {
  const [open, setOpen] = useState(false)
  const map = useMemo(() => new Map(options.map(o => [o.id, o.name])), [options])
  const selectedNames = value.map(id => map.get(id)).filter(Boolean) as string[]
  const remaining = options.filter(o => !value.includes(o.id))

  return (
    <div className="flex flex-wrap gap-2">
      {selectedNames.map((name, idx) => (
        <Badge key={idx} variant="secondary">{name}</Badge>
      ))}
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button variant="outline" size="sm">Add</Button>
        </PopoverTrigger>
        <PopoverContent className="p-0 w-72">
          <Command>
            <CommandInput placeholder="Search..." />
            <CommandList>
              <CommandEmpty>No results</CommandEmpty>
              <ScrollArea className="max-h-60">
                <CommandGroup>
                  {remaining.map((opt) => (
                    <CommandItem key={opt.id} onSelect={() => { onChange([...value, opt.id]); setOpen(false) }}>
                      {opt.name}
                    </CommandItem>
                  ))}
                </CommandGroup>
              </ScrollArea>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
      {value.length > 0 && (
        <Button variant="ghost" size="sm" onClick={() => onChange([])}>Clear</Button>
      )}
    </div>
  )
}

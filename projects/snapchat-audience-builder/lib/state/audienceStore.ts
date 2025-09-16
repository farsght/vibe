"use client"
import { proxy, useSnapshot } from 'valtio'

const state = proxy({
  name: '',
  regions: [] as number[],
  interests: [] as number[],
  demographics: [] as number[],
  devices: [] as number[],
  expand_reach: false,
  setName(name: string) { state.name = name },
  setRegions(ids: number[]) { state.regions = ids },
  setInterests(ids: number[]) { state.interests = ids },
  setDemographics(ids: number[]) { state.demographics = ids },
  setDevices(ids: number[]) { state.devices = ids },
  setExpandReach(v: boolean) { state.expand_reach = v },
})

export function useAudienceStore() {
  useSnapshot(state) // subscribe without causing rerenders of children
  return state
}

"use server";

import { z } from "zod";
import { repo } from "@/lib/db/repository";
import { logger } from "@/lib/logger";

export type OptionsResult = Awaited<ReturnType<typeof repo.getAllOptionsWithMeta>>;

export async function getOptionsAction(): Promise<OptionsResult> {
  const start = performance.now();
  try {
    const options = await repo.getAllOptionsWithMeta();
    logger.info({ msg: "getOptionsAction", durationMs: performance.now() - start, source: options.meta.source });
    return options;
  } catch (err: any) {
    logger.error({ msg: "getOptionsAction error", err: err?.message });
    throw err;
  }
}

const AudienceSchema = z.object({
  location: z.string().min(1),
  gender: z.enum(["male", "female", "unknown"]).optional(),
  ageRange: z.tuple([z.number().min(13), z.number().max(65)]),
  interests: z.array(z.string()).default([]),
  languages: z.array(z.string()).default([])
});

export type AudienceInput = z.infer<typeof AudienceSchema>;

export async function submitAudienceAction(input: AudienceInput) {
  const start = performance.now();
  try {
    const parsed = AudienceSchema.parse(input);
    await new Promise((r) => setTimeout(r, 200));
    const res = { id: crypto.randomUUID(), ...parsed };
    logger.info({ msg: "submitAudienceAction", durationMs: performance.now() - start });
    return res;
  } catch (err: any) {
    logger.error({ msg: "submitAudienceAction error", err: err?.message });
    throw err;
  }
}

export async function reloadOptionsAction(): Promise<OptionsResult> {
  // Force-refresh by invalidating cache and then fetching
  try {
    await repo.invalidateOptionsCache();
  } catch {}
  return getOptionsAction();
}
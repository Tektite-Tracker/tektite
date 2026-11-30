import * as z from 'zod';
import { zApiError } from '@/shared/api/generated/zod.gen';

const apiErrorSchema = zApiError.partial({ hint: true, kind: true }).extend({ message: z.string().min(1) });

export type ParsedError = { kind: string; message: string; hint: string; gates: unknown };

export const parseApiError = (error: unknown): ParsedError => {
  const parsed = apiErrorSchema.safeParse(error);
  return parsed.success
    ? {
        kind: parsed.data.kind ?? '',
        message: parsed.data.message,
        hint: parsed.data.hint ?? '',
        gates: parsed.data.gates ?? [],
      }
    : { kind: '', message: typeof error === 'string' ? error : '', hint: '', gates: [] };
};

export const isHumanActor = (actor: string) => actor.startsWith('human:');

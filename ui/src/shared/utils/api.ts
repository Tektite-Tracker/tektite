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

type KeyHead = { _id?: string; path?: { ref?: string } };

const statusId = 'status';

export const isAffectedByChange = (queryKey: readonly unknown[], refs: readonly string[]) => {
  const head = (queryKey[0] ?? {}) as KeyHead;
  const ref = head.path?.ref;
  return head._id !== statusId && (ref === undefined || refs.some((touched) => touched.includes(ref)));
};

const touchedSchema = z.object({
  path: z.object({ ref: z.string() }).optional().catch(undefined),
  body: z
    .object({ target: z.string().optional().catch(undefined), parent: z.string().optional().catch(undefined) })
    .optional()
    .catch(undefined),
});

export const parseTouchedRefs = (variables: unknown): string[] => {
  const parsed = touchedSchema.safeParse(variables);
  return parsed.success
    ? [parsed.data.path?.ref, parsed.data.body?.target, parsed.data.body?.parent].filter((ref) => ref !== undefined)
    : [];
};

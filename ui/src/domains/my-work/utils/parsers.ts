import * as z from 'zod';
import { requiredText } from '@/shared/utils/form';

const releaseSchema = z.object({ reason: requiredText });

export const parseReleaseForm = (values: { reason: string }) => releaseSchema.safeParse(values);

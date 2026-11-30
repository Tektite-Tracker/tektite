type Lease = { holder: string; expires_at: string } | null | undefined;

export const isLeased = (claim: Lease) => Boolean(claim?.holder);

export const isLeaseLive = (claim: Lease, now: number) => isLeased(claim) && Date.parse(claim?.expires_at ?? '') > now;

export const isOpenWork = (status: string) => status !== 'done' && status !== 'dropped';

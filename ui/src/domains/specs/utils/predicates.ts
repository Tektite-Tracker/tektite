export const isTicket = (node: { kind: string }) => node.kind === 'ticket';
export const isPlan = (node: { kind: string }) => node.kind === 'plan';
export const isGap = (node: { kind: string }) => node.kind === 'gap';
export const isSpec = (node: { kind: string }) => node.kind === 'spec';
export const isOpenNode = (node: { status: string }) => node.status !== 'done' && node.status !== 'dropped';

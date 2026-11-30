export const isClosedStatus = (status: string) => status === 'done' || status === 'dropped';
export const isPassing = (item: { exit_code?: number | null }) => item.exit_code === 0;

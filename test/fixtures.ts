export type Item = { name: string; score: number | null; nickname: string | null };

export const ana: Item = { name: 'Ana', score: 2, nickname: 'b' };
export const bob: Item = { name: 'Bob', score: null, nickname: 'C' };
export const cat: Item = { name: 'Cat', score: 7, nickname: null };
export const dan: Item = { name: 'Dan', score: 2, nickname: 'a' };

export const items = [bob, dan, cat, ana];

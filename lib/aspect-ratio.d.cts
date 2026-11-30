export type AspectRatio = '16:9' | '9:16';
export function validateAspect(value: unknown): AspectRatio;
export function videoFilter(value: AspectRatio): string;
export function encodingArgs(value: AspectRatio): string[];

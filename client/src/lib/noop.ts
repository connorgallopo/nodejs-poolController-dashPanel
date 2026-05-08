// Strict TS with `exactOptionalPropertyTypes` rejects passing `undefined`
// to a required prop. shadcn primitives (Switch.onCheckedChange) and
// other handlers are typed without `undefined`, so we route optional
// callbacks through this no-op to keep stub components ergonomic.
export const noop = (): void => undefined;

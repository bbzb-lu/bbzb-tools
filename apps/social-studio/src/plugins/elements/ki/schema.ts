import { z } from 'zod';

export const kiKinds = ['kreis', 'generiert', 'modifiziert'] as const;
export const kiTones = ['hell', 'dunkel'] as const;

export const kiPropsSchema = z.object({
  /** Kreis «KI» oder Label «KI generiert» / «KI modifiziert». */
  kind: z.enum(kiKinds),
  /** hell = weisse Fläche, dunkel = schwarze Fläche. */
  tone: z.enum(kiTones),
  /** Halbtransparente Fläche. */
  transparent: z.boolean(),
});
export type KiProps = z.infer<typeof kiPropsSchema>;

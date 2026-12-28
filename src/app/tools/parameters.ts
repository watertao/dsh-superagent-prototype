/** Model-facing tool parameters, projected as DSH's lossless-JSON contract requires. */
import { z } from 'zod'

/**
 * Project one tool's parameters for `ctx.tools.register`.
 * DSH requires model-facing parameters to be lossless JSON; Zod's `toJSONSchema` result carries a
 * non-enumerable `~standard` property, so copy its enumerable fields into a plain object.
 * @param schema - the tool's argument schema.
 * @returns the JSON Schema object registered as `parameters`.
 */
export function parametersJsonSchema(schema: z.ZodType): Record<string, unknown> {
  return { ...z.toJSONSchema(schema) }
}

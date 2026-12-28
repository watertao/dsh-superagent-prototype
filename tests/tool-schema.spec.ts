/** Model-facing tool parameters: DSH registers only lossless JSON, so a schema must not carry hidden own properties. */
import { expect, it } from 'vitest'
import { z } from 'zod'
import { parametersJsonSchema } from '../src/app/tools/parameters.ts'

/** The argument shape orchestrator tools register: a required string, a defaulted count and an optional bound. */
const schema = z.object({
  resource: z.string().min(1).describe('The resource, one of: root.'),
  offset: z.number().int().min(0).default(0).describe('Copy next_offset from the previous page.'),
  limit: z.number().int().min(1).max(8000).optional().describe('Characters of a text, 4000 by default and 8000 at most.'),
}).strict()

it('projects tool parameters as lossless JSON for ctx.tools.register', () => {
  const parameters = parametersJsonSchema(schema)
  // DSH detaches parameters for every model request and rejects a value a JSON round trip changes.
  expect(JSON.parse(JSON.stringify(parameters))).toStrictEqual(parameters)
  for (const key of Reflect.ownKeys(parameters)) {
    expect(Object.prototype.propertyIsEnumerable.call(parameters, key)).toBe(true)
  }
  expect(parameters).toMatchObject({ type: 'object', required: ['resource', 'offset'] })
})

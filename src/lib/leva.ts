// lib/leva.ts
// Re-export Leva's utilities in development, stub them out in production.
// This avoids including Leva observers & controls in the production bundle
// while keeping type safety in dev.

/* eslint-disable @typescript-eslint/ban-ts-comment */
// Use top-level await so that the dynamic import happens before exports are used.

let useControls: typeof import('leva').useControls
let button: typeof import('leva').button

if (import.meta.env.DEV) {
  // In development we want the real Leva utilities
  const leva = await import('leva')
  useControls = leva.useControls
  button = leva.button
} else {
  // In production we provide lightweight stubs that return schema defaults
  type Schema = Record<string, unknown>

  function extractDefaults(schema: Schema | undefined): Record<string, unknown> {
    const result: Record<string, unknown> = {}
    if (!schema || typeof schema !== 'object') return result
    for (const key of Object.keys(schema)) {
      const def = (schema as Record<string, unknown>)[key] as unknown as { value?: unknown }
      if (def && typeof def === 'object' && 'value' in def) {
        // Control entries: use the provided default value
        result[key] = (def as { value?: unknown }).value
      } else {
        // Non-standard entries (e.g., button()) – mirror as-is or leave undefined
        result[key] = (schema as Record<string, unknown>)[key]
      }
    }
    return result
  }

  // @ts-ignore – the exact signature isn't important in production
  useControls = (...args: unknown[]) => {
    // Signatures supported by Leva:
    //  - useControls(schema)
    //  - useControls(group, schema)
    //  - useControls(group, schema, deps)
    //  - useControls(schema, deps)
    let schema: Schema | undefined
    if (args.length >= 2 && typeof args[0] === 'string') {
      schema = args[1] as Schema
    } else if (args.length >= 1 && typeof args[0] === 'object') {
      schema = args[0] as Schema
    }
    return extractDefaults(schema)
  }

  // @ts-ignore – stub button control definition
  button = () => ({})
}

export { useControls, button }

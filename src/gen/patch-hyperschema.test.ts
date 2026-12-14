import { describe, it, expect } from 'vitest'
import { generateTypes } from './generator.js'
import { generateRoutesJS } from './route-generator.js'
import { patchHyperschema } from './patch-hyperschema.js'
import type { HerokuSchema, SchemaNode } from './schema-types.js'

// The upstream hyperschema omits the request body on the app "Refresh ACM"
// PATCH link, so the generator would emit no requestBody param and no
// hasRequestBody flag. patchHyperschema injects { acm_refresh: boolean } so
// both outputs reflect what the API actually requires. These tests exercise
// the injection through the shared normalizer path (generateTypes /
// generateRoutesJS), the same path the golden test uses.

function appWithRefreshACM(): HerokuSchema {
  return {
    definitions: {
      app: {
        definitions: {
          identity: { type: ['string'] },
        },
        links: [
          {
            title: 'Refresh ACM',
            description: 'Refresh ACM for an app',
            method: 'PATCH',
            rel: 'update',
            href: '/apps/{(%23%2Fdefinitions%2Fapp%2Fdefinitions%2Fidentity)}/acm',
            targetSchema: { $ref: '#/definitions/app' },
          },
        ],
      },
    },
  }
}

describe('patchHyperschema Refresh ACM injection', () => {
  it('emits AppRefreshACMOpts and a requestBody param after normalization', () => {
    const types = generateTypes(appWithRefreshACM())
    expect(types).toContain('export interface AppRefreshACMOpts')
    expect(types).toContain('refreshACM(appIdentity: string, requestBody: AppRefreshACMOpts)')
  })

  it('sets hasRequestBody: true on the refreshACM route', () => {
    const routes = generateRoutesJS(appWithRefreshACM())
    expect(routes).toContain('"refreshACM"')
    expect(routes).toContain('"hasRequestBody": true')
  })

  it('injects the acm_refresh boolean schema onto a schema-less link', () => {
    const schema = appWithRefreshACM()
    patchHyperschema(schema)
    const link = schema.definitions.app.links!.find(l => l.title === 'Refresh ACM')!
    expect(link.schema).toEqual({
      type: ['object'],
      properties: { acm_refresh: { type: ['boolean'] } },
      required: ['acm_refresh'],
    })
  })

  it('leaves a link that already has a schema untouched', () => {
    const schema = appWithRefreshACM()
    const existing = {
      type: ['object'],
      properties: { custom: { type: ['string'] } },
    }
    schema.definitions.app.links![0].schema = existing
    patchHyperschema(schema)
    expect(schema.definitions.app.links![0].schema).toBe(existing)
  })

  it('does not throw when there is no app definition', () => {
    const schema: HerokuSchema = { definitions: {} }
    expect(() => patchHyperschema(schema)).not.toThrow()
    expect(patchHyperschema(schema)).toBe(schema)
  })

  it('does not throw when app has no matching Refresh ACM link', () => {
    const schema: HerokuSchema = {
      definitions: {
        app: {
          links: [
            { title: 'Info', method: 'GET', href: '/apps/{id}' },
          ],
        },
      },
    }
    expect(() => patchHyperschema(schema)).not.toThrow()
    expect(schema.definitions.app.links![0].schema).toBeUndefined()
  })
})

// The upstream hyperschema's space "Create" link doesn't declare a
// `kpi_url` property, even though the API accepts it (spaces:create forwards
// a hidden --kpi-url flag). patchHyperschema injects the optional property
// so the generated SpaceCreateOpts type carries it without the CLI needing
// an `as` cast.

function schemaWithSpaceCreateLink(): HerokuSchema {
  return {
    definitions: {
      space: {
        definitions: {
          identity: { type: ['string'] },
        },
        links: [
          {
            title: 'Create',
            description: 'Create a new space.',
            method: 'POST',
            rel: 'create',
            href: '/spaces',
            schema: {
              type: ['object'],
              properties: {
                name: { type: ['string'] },
              },
            },
            targetSchema: { $ref: '#/definitions/space' },
          },
        ],
      },
    },
  }
}

describe('patchHyperschema space Create kpi_url injection', () => {
  it('adds kpi_url (optional, type string) to the Create link schema', () => {
    const schema = schemaWithSpaceCreateLink()
    patchHyperschema(schema)
    const createLink = schema.definitions.space.links!.find(l => l.title === 'Create')!
    expect(createLink.schema!.properties!.kpi_url).toEqual({ type: ['string'] })
    expect(createLink.schema!.required ?? []).not.toContain('kpi_url')
  })

  it('self-heals to a no-op when kpi_url is already present', () => {
    const schema = schemaWithSpaceCreateLink()
    const existing: SchemaNode = { type: ['string'], description: 'already patched' }
    schema.definitions.space.links![0].schema!.properties!.kpi_url = existing
    patchHyperschema(schema)
    expect(schema.definitions.space.links![0].schema!.properties!.kpi_url).toBe(existing)
  })

  it('does not throw when there is no space definition', () => {
    const schema: HerokuSchema = { definitions: {} }
    expect(() => patchHyperschema(schema)).not.toThrow()
  })

  it('does not throw when the space has no Create link', () => {
    const schema: HerokuSchema = {
      definitions: {
        space: {
          links: [{ title: 'Info', method: 'GET', href: '/spaces/{id}' }],
        },
      },
    }
    expect(() => patchHyperschema(schema)).not.toThrow()
    expect(schema.definitions.space.links![0].schema).toBeUndefined()
  })
})

// The upstream hyperschema's space-topology apps-item property is named
// `formation` (singular), but the topology response is a straight
// control-plane passthrough whose live payload key is `formations`
// (plural) — the CLI has always read `app.formations`. patchHyperschema
// renames the property KEY (not the $ref definition target) so the
// generated SpaceTopology type matches the real payload.

function schemaWithSpaceTopology(): HerokuSchema {
  return {
    definitions: {
      'space-topology': {
        definitions: {
          formation: {
            type: ['object'],
            properties: {
              type: { type: ['string'] },
              quantity: { type: ['integer'] },
            },
          },
        },
        properties: {
          apps: {
            type: ['array'],
            items: {
              type: ['object'],
              properties: {
                name: { type: ['string'] },
                formation: {
                  type: ['array'],
                  items: { $ref: '#/definitions/space-topology/definitions/formation' },
                },
              },
            },
          },
        },
      },
    },
  }
}

describe('patchHyperschema space-topology formations rename', () => {
  it('renames the apps-item formation property to formations, preserving shape', () => {
    const schema = schemaWithSpaceTopology()
    patchHyperschema(schema)
    const appProps = schema.definitions['space-topology'].properties!.apps.items!.properties!
    expect(appProps.formation).toBeUndefined()
    expect(appProps.formations).toEqual({
      type: ['array'],
      items: { $ref: '#/definitions/space-topology/definitions/formation' },
    })
  })

  it('leaves the $ref definition target named formation', () => {
    const schema = schemaWithSpaceTopology()
    patchHyperschema(schema)
    expect(schema.definitions['space-topology'].definitions!.formation).toBeDefined()
  })

  it('self-heals to a no-op when formations is already present', () => {
    const schema = schemaWithSpaceTopology()
    const appItemProps = schema.definitions['space-topology'].properties!.apps.items!.properties!
    const existing = appItemProps.formation
    appItemProps.formations = existing
    delete appItemProps.formation
    patchHyperschema(schema)
    expect(appItemProps.formations).toBe(existing)
    expect(appItemProps.formation).toBeUndefined()
  })

  it('does not throw when there is no space-topology definition', () => {
    const schema: HerokuSchema = { definitions: {} }
    expect(() => patchHyperschema(schema)).not.toThrow()
  })

  it('does not throw when apps items have no formation property', () => {
    const schema: HerokuSchema = {
      definitions: {
        'space-topology': {
          properties: {
            apps: {
              type: ['array'],
              items: {
                type: ['object'],
                properties: { name: { type: ['string'] } },
              },
            },
          },
        },
      },
    }
    expect(() => patchHyperschema(schema)).not.toThrow()
    const appProps = schema.definitions['space-topology'].properties!.apps.items!.properties!
    expect(appProps.formations).toBeUndefined()
  })
})

// The upstream hyperschema titles all three `usage` GET links "Info", so the
// generator's title disambiguation collapses them to a single `infoGet` route
// key (last-write-wins keeps only GET /teams/:team/usage). patchHyperschema
// renames the links by href so the route registry emits three real keys —
// forApp, forTeamApp, and infoGet — matching the three typed overloads.

function schemaWithUsageLinks(): HerokuSchema {
  return {
    definitions: {
      usage: {
        type: ['object'],
        properties: { id: { type: ['string'] } },
        links: [
          {
            title: 'Info',
            method: 'GET',
            rel: 'self',
            href: '/apps/{(%23%2Fdefinitions%2Fapp%2Fdefinitions%2Fidentity)}/usage',
            targetSchema: { $ref: '#/definitions/usage' },
          },
          {
            title: 'Info',
            method: 'GET',
            rel: 'self',
            href: '/teams/{(%23%2Fdefinitions%2Fteam%2Fdefinitions%2Fidentity)}/apps/{(%23%2Fdefinitions%2Fteam-app%2Fdefinitions%2Fidentity)}/usage',
            targetSchema: { $ref: '#/definitions/usage' },
          },
          {
            title: 'Info',
            method: 'GET',
            rel: 'self',
            href: '/teams/{(%23%2Fdefinitions%2Fteam%2Fdefinitions%2Fidentity)}/usage',
            targetSchema: { type: ['array'], items: { $ref: '#/definitions/usage' } },
          },
        ],
      },
    },
  }
}

describe('patchHyperschema usage route de-collision', () => {
  it('renames the three usage GET link titles by href', () => {
    const schema = schemaWithUsageLinks()
    patchHyperschema(schema)
    const byHref = (needle: string) =>
      schema.definitions.usage.links!.find(l => l.href!.includes(needle) && l.href!.endsWith('/usage'))!
    expect(byHref('/apps/').title).toBe('For App')
    // team-app: has both /teams/ and /apps/
    expect(
      schema.definitions.usage.links!.find(l => l.href!.includes('/teams/') && l.href!.includes('/apps/'))!.title,
    ).toBe('For Team App')
    // team-only: /teams/ without /apps/ — title stays "Info Get" so the key is infoGet
    expect(
      schema.definitions.usage.links!.find(l => l.href!.includes('/teams/') && !l.href!.includes('/apps/'))!.title,
    ).toBe('Info Get')
  })

  it('emits three distinct route keys (forApp, forTeamApp, infoGet), not one collapsed infoGet', () => {
    const routes = generateRoutesJS(schemaWithUsageLinks())
    const usageBlock = routes.match(/export const usage = \{[\s\S]*?\n\}/)![0]
    expect(usageBlock).toContain('"forApp"')
    expect(usageBlock).toContain('"forTeamApp"')
    expect(usageBlock).toContain('"infoGet"')
    // the team-only route keeps the infoGet key and its /teams/:team/usage path
    expect(usageBlock).toMatch(/"infoGet": \{[^}]*"path": "\/teams\/\{teamIdentity\}\/usage"/)
    // the app route is now reachable and points at /apps/:app/usage
    expect(usageBlock).toMatch(/"forApp": \{[^}]*"path": "\/apps\/\{appIdentity\}\/usage"/)
  })

  it('exposes the three methods on the generated HerokuClient usage surface', () => {
    const types = generateTypes(schemaWithUsageLinks())
    expect(types).toContain('forApp(appIdentity: string)')
    expect(types).toContain('forTeamApp(teamIdentity: string, teamAppIdentity: string)')
    expect(types).toContain('infoGet(teamIdentity: string)')
  })

  it('self-heals to a no-op when the usage links already have distinct titles', () => {
    const schema = schemaWithUsageLinks()
    schema.definitions.usage.links![0].title = 'For App'
    schema.definitions.usage.links![1].title = 'For Team App'
    schema.definitions.usage.links![2].title = 'Info Get'
    patchHyperschema(schema)
    expect(schema.definitions.usage.links!.map(l => l.title)).toEqual([
      'For App',
      'For Team App',
      'Info Get',
    ])
  })

  it('does not throw when there is no usage definition', () => {
    const schema: HerokuSchema = { definitions: {} }
    expect(() => patchHyperschema(schema)).not.toThrow()
  })
})

// `stack` and `generation` each ship two GET links both titled "List" — a
// global collection and an "available for a parent" scoped list — which collapse
// to a single `listGet` route key (last-write-wins drops the global list).
// `payment` ships two POST "Create" links (account vs team) with the same
// problem. patchHyperschema retitles the scoped link in each so the registry
// emits two real keys.

function schemaWithStackLinks(): HerokuSchema {
  return {
    definitions: {
      stack: {
        type: ['object'],
        properties: { id: { type: ['string'] } },
        links: [
          { title: 'Info', method: 'GET', rel: 'self', href: '/stacks/{(%23%2Fdefinitions%2Fstack%2Fdefinitions%2Fidentity)}' },
          { title: 'List', method: 'GET', rel: 'instances', href: '/stacks' },
          {
            title: 'List',
            method: 'GET',
            rel: 'instances',
            href: '/apps/{(%23%2Fdefinitions%2Fapp%2Fdefinitions%2Fidentity)}/available-stacks',
          },
        ],
      },
    },
  }
}

function schemaWithGenerationLinks(): HerokuSchema {
  return {
    definitions: {
      generation: {
        type: ['object'],
        properties: { id: { type: ['string'] } },
        links: [
          { title: 'List', method: 'GET', rel: 'instances', href: '/generations' },
          {
            title: 'List',
            method: 'GET',
            rel: 'instances',
            href: '/teams/{(%23%2Fdefinitions%2Fteam%2Fdefinitions%2Fidentity)}/available-generations',
          },
        ],
      },
    },
  }
}

function schemaWithPaymentLinks(): HerokuSchema {
  return {
    definitions: {
      payment: {
        type: ['object'],
        properties: { id: { type: ['string'] } },
        links: [
          { title: 'Create', method: 'POST', href: '/account/payments' },
          {
            title: 'Create',
            method: 'POST',
            href: '/teams/{(%23%2Fdefinitions%2Fteam%2Fdefinitions%2Fidentity)}/payments',
          },
        ],
      },
    },
  }
}

describe('patchHyperschema stack route de-collision', () => {
  it('retitles the app-scoped List link to "List Available"', () => {
    const schema = schemaWithStackLinks()
    patchHyperschema(schema)
    const byHref = (needle: string) => schema.definitions.stack.links!.find(l => l.href!.endsWith(needle))!
    expect(byHref('/available-stacks').title).toBe('List Available')
    expect(byHref('/stacks').title).toBe('List')
  })

  it('emits distinct `list` and `listAvailable` route keys with the right paths', () => {
    const routes = generateRoutesJS(schemaWithStackLinks())
    const block = routes.match(/export const stack = \{[\s\S]*?\n\}/)![0]
    expect(block).toMatch(/"list": \{[^}]*"path": "\/stacks"/)
    expect(block).toMatch(/"listAvailable": \{[^}]*"path": "\/apps\/\{appIdentity\}\/available-stacks"/)
    expect(block).not.toContain('"listGet"')
  })

  it('exposes both methods on the generated client, each with its real arity', () => {
    const types = generateTypes(schemaWithStackLinks())
    expect(types).toContain('list()')
    expect(types).toContain('listAvailable(appIdentity: string)')
  })

  it('self-heals to a no-op when the links already have distinct titles', () => {
    const schema = schemaWithStackLinks()
    schema.definitions.stack.links!.find(l => l.href!.endsWith('/available-stacks'))!.title = 'List Available'
    patchHyperschema(schema)
    expect(schema.definitions.stack.links!.map(l => l.title)).toEqual(['Info', 'List', 'List Available'])
  })

  it('does not throw when there is no stack definition', () => {
    expect(() => patchHyperschema({ definitions: {} })).not.toThrow()
  })
})

describe('patchHyperschema generation route de-collision', () => {
  it('retitles the available-generations link and emits distinct keys', () => {
    const schema = schemaWithGenerationLinks()
    patchHyperschema(schema)
    expect(schema.definitions.generation.links!.find(l => l.href!.endsWith('/available-generations'))!.title).toBe('List Available')
    const block = generateRoutesJS(schemaWithGenerationLinks()).match(/export const generation = \{[\s\S]*?\n\}/)![0]
    expect(block).toMatch(/"list": \{[^}]*"path": "\/generations"/)
    expect(block).toMatch(/"listAvailable": \{[^}]*"path": "\/teams\/\{teamIdentity\}\/available-generations"/)
  })
})

describe('patchHyperschema payment route de-collision', () => {
  it('retitles the team Create link and emits distinct keys', () => {
    const schema = schemaWithPaymentLinks()
    patchHyperschema(schema)
    expect(schema.definitions.payment.links!.find(l => l.href!.includes('/teams/'))!.title).toBe('Create For Team')
    const block = generateRoutesJS(schemaWithPaymentLinks()).match(/export const payment = \{[\s\S]*?\n\}/)![0]
    expect(block).toMatch(/"create": \{[^}]*"path": "\/account\/payments"/)
    expect(block).toMatch(/"createForTeam": \{[^}]*"path": "\/teams\/\{teamIdentity\}\/payments"/)
  })
})

// The upstream hyperschema's `source` "Create" link (POST /sources) sets
// strictProperties: true on its request schema with no explicit `required`
// array. The emitter reads strictProperties as "every property is required"
// for resource/response shapes, but the live controller
// (api_v3/sources.rb#source_expires_in) treats `expires_in` as optional and
// defaults it when absent. patchHyperschema carves out only `expires_in`,
// leaving every other property on the schema required.

function schemaWithSourceCreateLink(extraProperties: Record<string, SchemaNode> = {}): HerokuSchema {
  return {
    definitions: {
      source: {
        links: [
          {
            title: 'Create',
            description: 'Create URLs for uploading and downloading source.',
            method: 'POST',
            rel: 'create',
            href: '/sources',
            schema: {
              type: ['object'],
              strictProperties: true,
              properties: {
                expires_in: { type: ['integer'] },
                ...extraProperties,
              },
            },
            targetSchema: { $ref: '#/definitions/source' },
          },
        ],
      },
    },
  }
}

describe('patchHyperschema source Create strictProperties clearing', () => {
  it('clears strictProperties when true with no required array', () => {
    const schema = schemaWithSourceCreateLink()
    patchHyperschema(schema)
    const createLink = schema.definitions.source.links!.find(l => l.title === 'Create')!
    expect(createLink.schema!.strictProperties).toBe(false)
  })

  it('emits expires_in as optional on SourceCreateOpts after normalization', () => {
    const types = generateTypes(schemaWithSourceCreateLink())
    expect(types).toContain('expires_in?: number')
  })

  it('keeps other properties required when strictProperties is true', () => {
    const schema = schemaWithSourceCreateLink({ foo: { type: ['string'] } })
    patchHyperschema(schema)
    const createLink = schema.definitions.source.links!.find(l => l.title === 'Create')!
    expect(createLink.schema!.strictProperties).toBe(false)
    expect(createLink.schema!.required).toEqual(['foo'])
  })

  it('keeps other properties required when the required array is non-empty', () => {
    const schema = schemaWithSourceCreateLink({ foo: { type: ['string'] } })
    const createLink = schema.definitions.source.links!.find(l => l.title === 'Create')!
    createLink.schema!.required = ['foo']
    patchHyperschema(schema)
    expect(createLink.schema!.strictProperties).toBe(false)
    expect(createLink.schema!.required).toEqual(['foo'])
  })

  it('leaves strictProperties untouched when an explicit required array includes expires_in', () => {
    const schema = schemaWithSourceCreateLink()
    const createLink = schema.definitions.source.links!.find(l => l.title === 'Create')!
    createLink.schema!.required = ['expires_in']
    patchHyperschema(schema)
    expect(createLink.schema!.strictProperties).toBe(true)
  })

  it('self-heals to a no-op when strictProperties is already false', () => {
    const schema = schemaWithSourceCreateLink()
    const createLink = schema.definitions.source.links!.find(l => l.title === 'Create')!
    createLink.schema!.strictProperties = false
    patchHyperschema(schema)
    expect(createLink.schema!.strictProperties).toBe(false)
  })

  it('does not throw when there is no source definition', () => {
    const schema: HerokuSchema = { definitions: {} }
    expect(() => patchHyperschema(schema)).not.toThrow()
  })

  it('does not throw when source has no Create link', () => {
    const schema: HerokuSchema = {
      definitions: {
        source: {
          links: [{ title: 'Info', method: 'GET', href: '/sources/{id}' }],
        },
      },
    }
    expect(() => patchHyperschema(schema)).not.toThrow()
  })
})

// Upstream's public hyperschema only documents Info and List for `key`
// (SSH keys), but the live API also supports POST /account/keys and
// DELETE /account/keys/{id|fingerprint}. patchHyperschema injects both
// links so the generated client/routes reflect what the API supports.

function schemaWithKeyLinks(): HerokuSchema {
  return {
    definitions: {
      key: {
        type: ['object'],
        definitions: {
          identity: { type: ['string'] },
          public_key: {
            description: 'full public_key as uploaded',
            readOnly: true,
            type: ['string'],
          },
        },
        properties: {
          public_key: { $ref: '#/definitions/key/definitions/public_key' },
        },
        links: [
          {
            title: 'Info',
            method: 'GET',
            rel: 'self',
            href: '/account/keys/{(%23%2Fdefinitions%2Fkey%2Fdefinitions%2Fidentity)}',
          },
          { 
            title: 'List',
            method: 'GET',
            rel: 'instances',
            href: '/account/keys'
          },
        ],
      },
    },
  }
}

describe('patchHyperschema key create/delete injection', () => {
  it('injects Create and Delete links when absent', () => {
    const schema = schemaWithKeyLinks()
    patchHyperschema(schema)
    const create = schema.definitions.key.links!.find(l => l.rel === 'create')!
    const destroy = schema.definitions.key.links!.find(l => l.rel === 'destroy')!
    expect(create.method).toBe('POST')
    expect(create.href).toBe('/account/keys')
    expect(create.schema).toEqual({
      type: ['object'],
      required: ['public_key'],
      properties: { public_key: { $ref: '#/definitions/key/definitions/public_key' } },
    })
    expect(destroy.method).toBe('DELETE')
    expect(destroy.href).toBe('/account/keys/{(%23%2Fdefinitions%2Fkey%2Fdefinitions%2Fidentity)}')
    expect(destroy.schema).toBeUndefined()
  })

  it('emits create (POST, hasRequestBody) and delete (DELETE) route keys', () => {
    const routes = generateRoutesJS(schemaWithKeyLinks())
    const block = routes.match(/export const key = \{[\s\S]*?\n\}/)![0]
    expect(block).toMatch(/"create": \{[^}]*"method": "POST"[^}]*"path": "\/account\/keys"[^}]*"hasRequestBody": true/)
    expect(block).toMatch(/"delete": \{[^}]*"method": "DELETE"[^}]*"path": "\/account\/keys\/\{keyIdentity\}"/)
  })

  it('emits KeyCreateOpts with required public_key and create/delete client methods', () => {
    const types = generateTypes(schemaWithKeyLinks())
    expect(types).toContain('export interface KeyCreateOpts')
    expect(types).toMatch(/KeyCreateOpts \{\n\s*\/\*\* full public_key as uploaded \*\/\n\s*public_key: string/)
    expect(types).toContain('create(requestBody: KeyCreateOpts)')
    expect(types).toContain('delete(keyIdentity: string)')
  })

  it('self-heals to a no-op when Create and Delete links already exist', () => {
    const schema = schemaWithKeyLinks()
    patchHyperschema(schema)
    const linksAfterFirstPatch = schema.definitions.key.links!.length
    patchHyperschema(schema)
    expect(schema.definitions.key.links!.length).toBe(linksAfterFirstPatch)
  })

  it('does nothing when there is no key definition', () => {
    const schema: HerokuSchema = { definitions: {} }
    patchHyperschema(schema)
    expect(schema.definitions.key).toBeUndefined()
  })
})

// The public `3.sdk` hyperschema has no `pipeline-webhook*` resources, though
// they're production endpoints under the `3.webhooks` schema variant.
// patchHyperschema injects all three resources (`pipeline-webhook`,
// `pipeline-webhook-delivery`, `pipeline-webhook-event`) verbatim so they're
// part of the normal `3.sdk` output instead of a separate variant. Each
// injected resource's $refs point at an existing sibling (`app-webhook`,
// `pipeline`, `app-webhook-delivery`, `app-webhook-event`), so injection is
// guarded on that sibling actually being present.

function schemaWithPipelineWebhookPrereqs(): HerokuSchema {
  return {
    definitions: {
      pipeline: {
        definitions: {
          id: { type: ['string'] },
          name: { type: ['string'] },
        },
      },
      'app-webhook': {
        definitions: {
          authorization: { type: ['null', 'string'] },
          created_at: { type: ['string'] },
          id: { type: ['string'] },
          include: { type: ['array'], items: { type: ['string'] } },
          level: { enum: ['notify', 'sync'] },
          secret: { type: ['null', 'string'] },
          updated_at: { type: ['string'] },
          url: { type: ['string'] },
        },
      },
      'app-webhook-delivery': {
        type: ['object'],
      },
      'app-webhook-event': {
        type: ['object'],
      },
    },
  }
}

describe('patchHyperschema pipeline-webhook injection', () => {
  it('injects pipeline-webhook, pipeline-webhook-delivery, and pipeline-webhook-event', () => {
    const schema = schemaWithPipelineWebhookPrereqs()
    patchHyperschema(schema)
    expect(schema.definitions['pipeline-webhook']).toBeDefined()
    expect(schema.definitions['pipeline-webhook-delivery']).toBeDefined()
    expect(schema.definitions['pipeline-webhook-event']).toBeDefined()
  })

  it('gives pipeline-webhook create/delete/info/list/update links', () => {
    const schema = schemaWithPipelineWebhookPrereqs()
    patchHyperschema(schema)
    const rels = schema.definitions['pipeline-webhook'].links!.map(l => l.rel)
    expect(rels).toEqual(['create', 'destroy', 'self', 'instances', 'update'])
  })

  it('emits PipelineWebhook types and client methods after normalization', () => {
    const types = generateTypes(schemaWithPipelineWebhookPrereqs())
    expect(types).toContain('export interface PipelineWebhook')
    expect(types).toContain('export interface PipelineWebhookCreateOpts')
    expect(types).toContain(
      'create(pipelineIdentity: string, requestBody: PipelineWebhookCreateOpts): Promise<PipelineWebhookCreateResult>',
    )
    expect(types).toContain(
      'delete(pipelineIdentity: string, appWebhookIdentity: string)',
    )
    expect(types).toContain(
      'update(pipelineIdentity: string, appWebhookIdentity: string, requestBody: PipelineWebhookUpdateOpts)',
    )
  })

  it('emits pipelineWebhookDelivery and pipelineWebhookEvent methods returning the shared app-webhook types', () => {
    const types = generateTypes(schemaWithPipelineWebhookPrereqs())
    expect(types).toContain(
      'info(pipelineIdentity: string, appWebhookDeliveryIdentity: string): Promise<AppWebhookDelivery>',
    )
    expect(types).toContain(
      'info(pipelineIdentity: string, appWebhookEventIdentity: string): Promise<AppWebhookEvent>',
    )
  })

  it('emits create/delete/info/list/update route entries for pipelineWebhook, with hasRequestBody on create/update', () => {
    const routes = generateRoutesJS(schemaWithPipelineWebhookPrereqs())
    const block = routes.match(/export const pipelineWebhook = \{[\s\S]*?\n\}/)![0]
    expect(block).toMatch(/"create": \{[\s\S]*?"path": "\/pipelines\/\{pipelineIdentity\}\/webhooks"[\s\S]*?"hasRequestBody": true/)
    expect(block).toMatch(/"delete": \{[^}]*"method": "DELETE"/)
    expect(block).toMatch(/"update": \{[\s\S]*?"hasRequestBody": true/)
  })

  it('emits info/list route entries for pipelineWebhookDelivery and pipelineWebhookEvent', () => {
    const routes = generateRoutesJS(schemaWithPipelineWebhookPrereqs())
    expect(routes).toMatch(
      /export const pipelineWebhookDelivery = \{[^}]*"info": \{[^}]*"path": "\/pipelines\/\{pipelineIdentity\}\/webhook-deliveries\/\{appWebhookDeliveryIdentity\}"/,
    )
    expect(routes).toMatch(
      /export const pipelineWebhookEvent = \{[^}]*"info": \{[^}]*"path": "\/pipelines\/\{pipelineIdentity\}\/webhook-events\/\{appWebhookEventIdentity\}"/,
    )
  })

  it('self-heals to a no-op when pipeline-webhook already exists', () => {
    const schema = schemaWithPipelineWebhookPrereqs()
    const existing = schema.definitions['pipeline-webhook'] = { description: 'already patched' }
    patchHyperschema(schema)
    expect(schema.definitions['pipeline-webhook']).toBe(existing)
  })

  it('does not inject pipeline-webhook when app-webhook is missing', () => {
    const schema = schemaWithPipelineWebhookPrereqs()
    delete schema.definitions['app-webhook']
    patchHyperschema(schema)
    expect(schema.definitions['pipeline-webhook']).toBeUndefined()
  })

  it('does not inject pipeline-webhook when pipeline is missing', () => {
    const schema = schemaWithPipelineWebhookPrereqs()
    delete schema.definitions['pipeline']
    patchHyperschema(schema)
    expect(schema.definitions['pipeline-webhook']).toBeUndefined()
  })

  it('does not inject pipeline-webhook-delivery when app-webhook-delivery is missing', () => {
    const schema = schemaWithPipelineWebhookPrereqs()
    delete schema.definitions['app-webhook-delivery']
    patchHyperschema(schema)
    expect(schema.definitions['pipeline-webhook-delivery']).toBeUndefined()
  })

  it('does not inject pipeline-webhook-event when app-webhook-event is missing', () => {
    const schema = schemaWithPipelineWebhookPrereqs()
    delete schema.definitions['app-webhook-event']
    patchHyperschema(schema)
    expect(schema.definitions['pipeline-webhook-event']).toBeUndefined()
  })
})

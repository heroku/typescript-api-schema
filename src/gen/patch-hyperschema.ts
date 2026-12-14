// Targeted patches for gaps in the upstream Heroku hyperschema.
//
// "Refresh ACM" (PATCH /apps/{id}/acm) on `app` ships no `schema` block, so the
// generator emits no requestBody param or flag — but the API requires
// `{ acm_refresh: true }`. Inject it. Self-heals if upstream adds the schema.

import type { HerokuSchema, ResourceDefinition, SchemaLink, SchemaNode } from './schema-types.js'

const REFRESH_ACM_SCHEMA: SchemaNode = {
  type: ['object'],
  properties: { acm_refresh: { type: ['boolean'] } },
  required: ['acm_refresh'],
}

// Upstream has no `space-dyno` resource, so GET /spaces/{id}/dynos (heroku
// spaces:ps) has no route or type. Inject a minimal resource mirroring
// `space-host`: each item is { app_name, dynos }, with `dynos` reusing the
// generated `Dyno` type via $ref. Self-heals if upstream adds `space-dyno`.
const SPACE_DYNO_LIST_LINK: SchemaLink = {
  title: 'List',
  description: 'Current running dynos for a space, grouped by app.',
  method: 'GET',
  rel: 'instances',
  href: '/spaces/{(%23%2Fdefinitions%2Fspace%2Fdefinitions%2Fidentity)}/dynos',
  targetSchema: {
    type: ['array'],
    items: { $ref: '#/definitions/space-dyno' },
  },
}

const SPACE_DYNO_DEFINITION: ResourceDefinition = {
  description: 'Dynos running in a space, grouped by app.',
  type: ['object'],
  strictProperties: true,
  definitions: {
    app_name: {
      description: 'unique name of app',
      readOnly: true,
      type: ['string'],
    },
  },
  properties: {
    app_name: { $ref: '#/definitions/space-dyno/definitions/app_name' },
    dynos: {
      description: 'dynos running for this app in the space',
      readOnly: true,
      type: ['array'],
      items: { $ref: '#/definitions/dyno' },
    },
  },
  links: [SPACE_DYNO_LIST_LINK],
}

function hasSpaceDynoListLink(links: SchemaLink[] | undefined): boolean {
  return Boolean(links?.some(l => l.rel === 'instances' && l.method?.toUpperCase() === 'GET'))
}

// Upstream's public hyperschema only documents Info and List for `key`
// (SSH keys), but the live API also supports creating and deleting keys:
// POST /account/keys and DELETE /account/keys/{id|fingerprint}. Inject
// them here so the generated client/routes reflect what the API actually
// supports. Self-heals once the public schema adds these links.
const KEY_CREATE_LINK: SchemaLink = {
  title: 'Create',
  description: 'Create a new key.',
  method: 'POST',
  rel: 'create',
  href: '/account/keys',
  schema: {
    type: ['object'],
    required: ['public_key'],
    properties: {
      public_key: { $ref: '#/definitions/key/definitions/public_key' },
    },
  },
  targetSchema: { $ref: '#/definitions/key' },
}

const KEY_DELETE_LINK: SchemaLink = {
  title: 'Delete',
  description: 'Delete an existing key',
  method: 'DELETE',
  rel: 'destroy',
  href: '/account/keys/{(%23%2Fdefinitions%2Fkey%2Fdefinitions%2Fidentity)}',
  targetSchema: { $ref: '#/definitions/key' },
}

function hasKeyLink(links: SchemaLink[] | undefined, rel: string, method: string): boolean {
  return Boolean(links?.some(l => l.rel === rel && l.method?.toUpperCase() === method))
}

// The public `3.sdk` hyperschema has no `pipeline-webhook*` resources, but
// they're production endpoints under the `3.webhooks` schema variant — they
// just haven't been promoted into `3.sdk` yet. Rather than generate and
// publish a whole second variant (which duplicates every other resource),
// inject the three resources verbatim from `3.webhooks` so they're part of
// the normal `3.sdk` output. Self-heals once upstream adds them to `3.sdk`.
const PIPELINE_WEBHOOK_CREATE_LINK: SchemaLink = {
  title: 'Create',
  description: 'Create a pipeline webhook subscription.',
  method: 'POST',
  rel: 'create',
  href: '/pipelines/{(%23%2Fdefinitions%2Fpipeline%2Fdefinitions%2Fidentity)}/webhooks',
  schema: {
    type: ['object'],
    additionalProperties: false,
    required: ['include', 'level', 'url'],
    properties: {
      authorization: { $ref: '#/definitions/app-webhook/definitions/authorization' },
      include: { $ref: '#/definitions/app-webhook/definitions/include' },
      level: { $ref: '#/definitions/app-webhook/definitions/level' },
      secret: { $ref: '#/definitions/app-webhook/definitions/secret' },
      url: { $ref: '#/definitions/app-webhook/definitions/url' },
    },
  },
  targetSchema: { $ref: '#/definitions/pipeline-webhook/definitions/pipeline_webhook' },
}

const PIPELINE_WEBHOOK_DELETE_LINK: SchemaLink = {
  title: 'Delete',
  description: 'Removes a pipeline webhook subscription.',
  method: 'DELETE',
  rel: 'destroy',
  href: '/pipelines/{(%23%2Fdefinitions%2Fpipeline%2Fdefinitions%2Fidentity)}/webhooks/{(%23%2Fdefinitions%2Fapp-webhook%2Fdefinitions%2Fidentity)}',
  targetSchema: { $ref: '#/definitions/pipeline-webhook/definitions/pipeline_webhook' },
}

const PIPELINE_WEBHOOK_INFO_LINK: SchemaLink = {
  title: 'Info',
  description: 'Returns the info for a pipeline webhook subscription.',
  method: 'GET',
  rel: 'self',
  href: '/pipelines/{(%23%2Fdefinitions%2Fpipeline%2Fdefinitions%2Fidentity)}/webhooks/{(%23%2Fdefinitions%2Fapp-webhook%2Fdefinitions%2Fidentity)}',
  targetSchema: { $ref: '#/definitions/pipeline-webhook/definitions/pipeline_webhook' },
}

const PIPELINE_WEBHOOK_LIST_LINK: SchemaLink = {
  title: 'List',
  description: 'List all webhook subscriptions for a particular pipeline.',
  method: 'GET',
  rel: 'instances',
  href: '/pipelines/{(%23%2Fdefinitions%2Fpipeline%2Fdefinitions%2Fidentity)}/webhooks',
  targetSchema: {
    type: ['array'],
    items: { $ref: '#/definitions/pipeline-webhook/definitions/pipeline_webhook' },
  },
}

const PIPELINE_WEBHOOK_UPDATE_LINK: SchemaLink = {
  title: 'Update',
  description: 'Updates the details of an pipeline webhook subscription.',
  method: 'PATCH',
  rel: 'update',
  href: '/pipelines/{(%23%2Fdefinitions%2Fpipeline%2Fdefinitions%2Fidentity)}/webhooks/{(%23%2Fdefinitions%2Fapp-webhook%2Fdefinitions%2Fidentity)}',
  schema: {
    type: ['object'],
    strictProperties: false,
    properties: {
      authorization: { $ref: '#/definitions/app-webhook/definitions/authorization' },
      include: { $ref: '#/definitions/app-webhook/definitions/include' },
      level: { $ref: '#/definitions/app-webhook/definitions/level' },
      secret: { $ref: '#/definitions/app-webhook/definitions/secret' },
      url: { $ref: '#/definitions/app-webhook/definitions/url' },
    },
  },
  targetSchema: { $ref: '#/definitions/pipeline-webhook/definitions/pipeline_webhook' },
}

const PIPELINE_WEBHOOK_DEFINITION: ResourceDefinition = {
  description: 'Represents the details of a webhook subscription',
  stability: 'production',
  strictProperties: false,
  required: ['created_at', 'id', 'include', 'level', 'updated_at', 'url'],
  type: ['object'],
  definitions: {
    pipeline_webhook: {
      type: ['object'],
      description: 'pipeline webhook',
      properties: {
        pipeline: {
          description: 'identity of pipeline.',
          type: ['object'],
          strictProperties: true,
          properties: {
            id: { $ref: '#/definitions/pipeline/definitions/id' },
            name: { $ref: '#/definitions/pipeline/definitions/name' },
          },
        },
        created_at: { $ref: '#/definitions/app-webhook/definitions/created_at' },
        id: { $ref: '#/definitions/app-webhook/definitions/id' },
        include: { $ref: '#/definitions/app-webhook/definitions/include' },
        level: { $ref: '#/definitions/app-webhook/definitions/level' },
        updated_at: { $ref: '#/definitions/app-webhook/definitions/updated_at' },
        url: { $ref: '#/definitions/app-webhook/definitions/url' },
      },
    },
  },
  properties: {
    created_at: { $ref: '#/definitions/app-webhook/definitions/created_at' },
    id: { $ref: '#/definitions/app-webhook/definitions/id' },
    include: { $ref: '#/definitions/app-webhook/definitions/include' },
    level: { $ref: '#/definitions/app-webhook/definitions/level' },
    updated_at: { $ref: '#/definitions/app-webhook/definitions/updated_at' },
    url: { $ref: '#/definitions/app-webhook/definitions/url' },
  },
  links: [
    PIPELINE_WEBHOOK_CREATE_LINK,
    PIPELINE_WEBHOOK_DELETE_LINK,
    PIPELINE_WEBHOOK_INFO_LINK,
    PIPELINE_WEBHOOK_LIST_LINK,
    PIPELINE_WEBHOOK_UPDATE_LINK,
  ],
}

const PIPELINE_WEBHOOK_DELIVERY_DEFINITION: ResourceDefinition = {
  description: 'Represents the delivery of a webhook notification, including its current status.',
  stability: 'production',
  strictProperties: true,
  type: ['object'],
  links: [
    {
      title: 'Info',
      description: 'Returns the info for an existing delivery.',
      method: 'GET',
      rel: 'self',
      href: '/pipelines/{(%23%2Fdefinitions%2Fpipeline%2Fdefinitions%2Fidentity)}/webhook-deliveries/{(%23%2Fdefinitions%2Fapp-webhook-delivery%2Fdefinitions%2Fidentity)}',
      targetSchema: { $ref: '#/definitions/app-webhook-delivery' },
    },
    {
      title: 'List',
      description: 'Lists existing deliveries for a pipeline.',
      method: 'GET',
      rel: 'instances',
      href: '/pipelines/{(%23%2Fdefinitions%2Fpipeline%2Fdefinitions%2Fidentity)}/webhook-deliveries',
      targetSchema: {
        type: ['array'],
        items: { $ref: '#/definitions/app-webhook-delivery' },
      },
    },
  ],
}

const PIPELINE_WEBHOOK_EVENT_DEFINITION: ResourceDefinition = {
  description: 'Represents a webhook event that occurred.',
  stability: 'production',
  strictProperties: true,
  type: ['object'],
  links: [
    {
      title: 'Info',
      description: 'Returns the info for a specified webhook event.',
      method: 'GET',
      rel: 'self',
      href: '/pipelines/{(%23%2Fdefinitions%2Fpipeline%2Fdefinitions%2Fidentity)}/webhook-events/{(%23%2Fdefinitions%2Fapp-webhook-event%2Fdefinitions%2Fidentity)}',
      targetSchema: { $ref: '#/definitions/app-webhook-event' },
    },
    {
      title: 'List',
      description: 'Lists existing webhook events for a pipeline.',
      method: 'GET',
      rel: 'instances',
      href: '/pipelines/{(%23%2Fdefinitions%2Fpipeline%2Fdefinitions%2Fidentity)}/webhook-events',
      targetSchema: {
        type: ['array'],
        items: { $ref: '#/definitions/app-webhook-event' },
      },
    },
  ],
}

// Mutates `schema` in place and returns it for chaining.
export function patchHyperschema(schema: HerokuSchema): HerokuSchema {
  const app = schema.definitions?.['app']
  const link = app?.links?.find(
    l => l.title === 'Refresh ACM' && l.method?.toUpperCase() === 'PATCH',
  )
  if (link && !link.schema) {
    link.schema = REFRESH_ACM_SCHEMA
  }

  const definitions = schema.definitions
  if (definitions) {
    const spaceDyno = definitions['space-dyno']
    if (!spaceDyno) {
      definitions['space-dyno'] = structuredClone(SPACE_DYNO_DEFINITION)
    } else if (!hasSpaceDynoListLink(spaceDyno.links)) {
      spaceDyno.links = [...(spaceDyno.links ?? []), structuredClone(SPACE_DYNO_LIST_LINK)]
    }

    const key = definitions['key']
    if (key) {
      if (!hasKeyLink(key.links, 'create', 'POST')) {
        key.links = [...(key.links ?? []), structuredClone(KEY_CREATE_LINK)]
      }
      if (!hasKeyLink(key.links, 'destroy', 'DELETE')) {
        key.links = [...(key.links ?? []), structuredClone(KEY_DELETE_LINK)]
      }
    }

    // The space "Create" link omits `kpi_url`, though the API accepts it (and
    // spaces:create forwards a hidden --kpi-url flag). Inject it as optional so
    // SpaceCreateOpts carries it without an `as`-cast. Self-heals if upstream adds it.
    const space = definitions['space']
    const createLink = space?.links?.find(
      l => l.title === 'Create' && l.method?.toUpperCase() === 'POST',
    )
    if (createLink?.schema) {
      createLink.schema.properties ??= {}
      createLink.schema.properties.kpi_url ??= { type: ['string'] }
    }

    // `space-topology`'s apps-item property is `formation` (singular), but the
    // response is a control-plane passthrough whose live key is `formations`
    // (plural) — the CLI reads `app.formations`. Rename the property key only
    // (the $ref target keeps `formation`). Self-heals if upstream renames it.
    const spaceTopology = definitions['space-topology']
    const topologyAppProps = spaceTopology?.properties?.['apps']?.items?.properties
    if (topologyAppProps?.formation && !topologyAppProps.formations) {
      topologyAppProps.formations = topologyAppProps.formation
      delete topologyAppProps.formation
    }

    // All three `usage` GET links share the title "Info", so title disambiguation
    // collapses them to one `infoGet` key (last-write-wins keeps GET
    // /teams/{team}/usage); the app and team-app overloads type-check but
    // mis-dispatch at runtime. Retitle by href so the registry emits three keys:
    // `forApp`, `forTeamApp`, and `infoGet` (the unchanged team route). Matched by
    // href, not the colliding title; self-heals if upstream gives distinct titles.
    const usage = definitions['usage']
    if (usage?.links) {
      for (const link of usage.links) {
        if (link.method?.toUpperCase() !== 'GET' || !link.href?.endsWith('/usage')) continue
        const hasTeam = link.href.includes('/teams/')
        const hasApp = link.href.includes('/apps/')
        const target = hasTeam && hasApp ? 'For Team App' : hasTeam ? 'Info Get' : 'For App'
        if (link.title !== target) {
          link.title = target
        }
      }
    }

    // `stack` has two GET links both titled "List" — GET /stacks (all stacks) and
    // GET /apps/{app}/available-stacks. Identical title+method defeats title
    // disambiguation, so both collapse to one `listGet` key; last-write-wins drops
    // the global list and the no-arg `listGet()` overload mis-dispatches at runtime
    // (missing path param -> throws). Retitle the app-scoped link so the registry
    // emits `list` and `listAvailable`. Matched by href; self-heals as above.
    const stack = definitions['stack']
    const stackAvailable = stack?.links?.find(
      l => l.method?.toUpperCase() === 'GET' && l.href?.endsWith('/available-stacks'),
    )
    if (stackAvailable && stackAvailable.title !== 'List Available') {
      stackAvailable.title = 'List Available'
    }

    // Same two-"List"-GET collision as `stack`: GET /generations and
    // GET /teams/{team}/available-generations collapse to one `listGet` key.
    // Retitle the team-scoped link so the registry emits `list` and `listAvailable`.
    const generation = definitions['generation']
    const generationAvailable = generation?.links?.find(
      l => l.method?.toUpperCase() === 'GET' && l.href?.endsWith('/available-generations'),
    )
    if (generationAvailable && generationAvailable.title !== 'List Available') {
      generationAvailable.title = 'List Available'
    }

    // Same collision for `payment`: POST /account/payments and
    // POST /teams/{team}/payments both titled "Create" collapse to one `create`
    // key. Retitle the team-scoped link so the registry emits `create` and
    // `createForTeam`.
    const payment = definitions['payment']
    const teamPaymentCreate = payment?.links?.find(
      l => l.method?.toUpperCase() === 'POST' && l.href?.includes('/teams/'),
    )
    if (teamPaymentCreate && teamPaymentCreate.title !== 'Create For Team') {
      teamPaymentCreate.title = 'Create For Team'
    }

    // WHY: The upstream hyperschema's `source` "Create" link (POST /sources)
    // sets `strictProperties: true` on its request schema with no explicit
    // `required` array. Our emitter reads `strictProperties` as "every
    // property is required" (see normalize-hyperschema.ts effectiveRequired()),
    // which would mark `expires_in` as required — but the live controller
    // (api_v3/sources.rb#source_expires_in) treats it as optional and
    // defaults it when absent.
    //
    // We mark `expires_in` as optional by clearing `strictProperties` when
    // `expires_in` isn't in the `required` array. Then, we set `required` to 
    // every other property on the schema so each one stays required, per 
    // effectiveRequired()'s convention.
    const source = definitions['source']
    const sourceCreateLink = source?.links?.find(
      l => l.title === 'Create' && l.method?.toUpperCase() === 'POST',
    )
    const sourceCreateSchema = sourceCreateLink?.schema
    if (
      sourceCreateSchema?.strictProperties &&
      sourceCreateSchema.properties?.['expires_in'] &&
      !sourceCreateSchema.required?.includes('expires_in')
    ) {
      sourceCreateSchema.required = Object.keys(sourceCreateSchema.properties).filter(
        key => key !== 'expires_in',
      )
      sourceCreateSchema.strictProperties = false
    }

    // Each injected resource's $refs point at an existing sibling definition
    // (`app-webhook`, `pipeline`, `app-webhook-delivery`, `app-webhook-event`).
    // Only inject when that sibling is actually present, so a schema that
    // doesn't carry it isn't left with dangling refs.
    if (!definitions['pipeline-webhook'] && definitions['app-webhook'] && definitions['pipeline']) {
      definitions['pipeline-webhook'] = structuredClone(PIPELINE_WEBHOOK_DEFINITION)
    }
    if (!definitions['pipeline-webhook-delivery'] && definitions['app-webhook-delivery']) {
      definitions['pipeline-webhook-delivery'] = structuredClone(PIPELINE_WEBHOOK_DELIVERY_DEFINITION)
    }
    if (!definitions['pipeline-webhook-event'] && definitions['app-webhook-event']) {
      definitions['pipeline-webhook-event'] = structuredClone(PIPELINE_WEBHOOK_EVENT_DEFINITION)
    }
  }

  return schema
}

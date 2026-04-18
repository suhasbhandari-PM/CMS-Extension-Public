# QT CMS API Notes

## CMS APIs Used In This Extension

### 1) Story by ID
- Endpoint: `GET /api/v1/stories/{story-id}`
- Example: `https://www.deccanherald.com/api/v1/stories/<uuid>`
- Used in: `editor/story-fetch.js`
- Purpose: Primary story fetch when URL contains a UUID
- Response structure (observed/used):
```json
{
  "story": {
    "id": "uuid",
    "headline": "string",
    "slug": "string",
    "url": "string",
    "story-template": "string",
    "hero-image-url": "string",
    "hero-image-s3-key": "string",
    "alternative": {
      "home": {
        "default": {
          "hero-image": {
            "hero-image-url": "string"
          }
        }
      },
      "social": {
        "default": {
          "hero-image": {
            "hero-image-url": "string"
          }
        }
      }
    },
    "cards": []
  }
}
```

### 2) Story by Slug
- Endpoint: `GET /api/v1/stories-by-slug?slug={slug}`
- Example: `https://www.prajavani.net/api/v1/stories-by-slug?slug=news/india/foo-bar`
- Used in: `editor/story-fetch.js`
- Purpose: Fallback story fetch for slug/permalink URLs
- Response structure (observed/used):
```json
{
  "story": {
    "id": "uuid",
    "headline": "string",
    "slug": "string",
    "url": "string",
    "story-template": "string",
    "hero-image-url": "string",
    "hero-image-s3-key": "string",
    "cards": []
  }
}
```

### 3) Publisher Config
- Endpoint: `GET /api/v1/config`
- Example: `https://www.deccanherald.com/api/v1/config`
- Used in: `editor/story-fetch.js`
- Purpose: Reads `cdn-image` base to normalize hero/listicle media URLs
- Response structure (used):
```json
{
  "cdn-image": "https://media.assettype.com",
  "publisher-id": 0,
  "publisher-name": "string"
}
```

### 4) Legacy Story API (Itsman Format)
- Endpoint: `GET /api/story/{story-id}?format=itsman-x`
- Example: `https://dh-sandbox.quintype.com/api/story/<story-id>?format=itsman-x`
- Used in: `content.js`
- Purpose: Fetches hero image URL in CMS manage page helper flow
- Response structure (observed):
```json
{
  "story": {
    "id": "uuid",
    "headline": "string",
    "slug": "string",
    "story-template": "string",
    "hero-image": {
      "key": "string",
      "url": "https://images.assettype.com/...",
      "caption": "string",
      "metadata": {
        "width": 0,
        "height": 0,
        "mime-type": "string",
        "file-size": 0,
        "file-name": "string"
      }
    },
    "cards": [],
    "tree": []
  }
}
```

### 5) Section Tree
- Endpoint: `GET /api/section?include-deleted=true&format=tree`
- Example: `https://dh-sandbox.quintype.com/api/section?include-deleted=true&format=tree`
- Used in: `workspace_counts.js`
- Purpose: Loads full section hierarchy (including deleted) for section filtering and per-section reporting
- Response structure (observed/used):
```json
[
  {
    "id": 0,
    "name": "string",
    "display-name": "string",
    "slug": "string",
    "parent-id": 0,
    "deleted-at": 0,
    "children": []
  }
]
```

### 6) Workspace Realtime Aggregation
- Endpoint: `POST /api/workspace/stories/realtime`
- Example: `https://dh-sandbox.quintype.com/api/workspace/stories/realtime`
- Used in: `workspace_counts.js`
- Purpose: Returns aggregated status counts (`aggregations.status`) for selected source/section/date window
- Response structure (observed):
```json
{
  "aggregations": {
    "status": {
      "all": 0,
      "open": 0,
      "draft": 0,
      "needs-approval": 0,
      "pending-approval": 0,
      "published": 0,
      "scheduled": 0,
      "failed": 0
    }
  },
  "recent-stories": ["uuid"],
  "computed-at": 0,
  "filter-hash": "string"
}
```

## CMS Media Search API (Observed In CMS Network)

### Endpoint
`GET /api/search/media/image`

Example:
`https://dh-sandbox.quintype.com/api/search/media/image?operator=or&provider=all&q=budget&geo-radius=2km`

### Query Parameters
- `q` (string): search term
- `operator` (string): `or` or `and` token matching
- `provider` (string): usually `all`
- `geo-radius` (string): e.g. `2km`

### Response structure (observed)
```json
{
  "providers": {
    "media-library": {
      "media": [
        {
          "count": 0,
          "image": {
            "key": "string",
            "url": "https://images.assettype.com/..."
          },
          "instances": [
            {
              "story-id": "uuid",
              "story-headlines": ["string"],
              "story-element-id": "uuid",
              "caption": "string",
              "media-context": "hero-image|story-image",
              "metadata": {}
            }
          ]
        }
      ],
      "page": {
        "total": 0
      },
      "aggregations": {
        "source": {
          "publisher": 0
        },
        "total-count": 0
      }
    }
  }
}
```

### Observed Matching Basis (validated in dh-sandbox on 2026-02-24)
- Matches `image.key` / filename / path token
- Matches caption text (including stored HTML content in captions)
- Matches story headline text linked to image usage
- Matches file token text like extension keywords (example: `avif`)
- Case-insensitive matching

### Not Observed As Match Fields
- `story-id` (UUID query returned no results in test)
- `story-element-id` (UUID query returned no results in test)

### Operator Behavior
- `operator=or`: broad match, any token can match
- `operator=and`: strict match, all tokens should match

## Additional CMS UI APIs (Observed in Live CMS on 2026-02-24)

### 1) Route Data
- Endpoint: `GET /api/route-data.json?path={encoded-path}`
- Example: `GET /api/route-data.json?path=%2Fstory%2F<story-id>`
- Seen in: workspace and story editor routes
- Purpose: Returns route bootstrap payload (publisher config, sections, story templates, feature toggles)
- Response structure (observed):
```json
{
  "httpStatusCode": 200,
  "path": "/story/<id>",
  "appVersion": "string",
  "config": {
    "publisher": {
      "id": 0,
      "name": "string",
      "editor-url": "string",
      "website-url": "string"
    },
    "sections": [],
    "storyTemplates": []
  }
}
```

### 2) Workspace List API
- Endpoint: `POST /api/workspace`
- Seen in: workspace listing (`/workspace/published`, `/workspace/open`)
- Purpose: Returns story list with `hits` and `stories`
- Common request keys seen: `post-filter-status`, `sort`, `limit`, `fields`, `search-type`
- Section field behavior (validated in dh-sandbox on 2026-02-24):
- Default workspace `fields` does not include section names.
- Adding `sections` to `fields` returns section objects per story with `id`, `name`, `slug`.
- Adding only `section-id` or `section-name` did not return section info in this workspace.
- Response structure (observed):
```json
{
  "hits": 0,
  "stories": [
    {
      "id": "uuid",
      "headline": "string",
      "slug": "string",
      "status": "draft|published|...",
      "story-template": "string",
      "is-published": true,
      "author-name": "string",
      "author-id": 0,
      "authors": [],
      "updated-at": 0,
      "first-published-at": 0,
      "last-published-at": 0,
      "public-preview-url": "string",
      "frontend-url": "string",
      "metadata": {},
      "sections": [
        {
          "id": 0,
          "name": "string",
          "slug": "string",
          "data": null
        }
      ]
    }
  ]
}
```

### 3) Workspace Dashboard Realtime API
- Endpoint: `POST /api/workspace/stories/realtime`
- Seen in: workspace polling and tab/status updates
- Purpose: Returns lightweight dashboard counts + recent stories
- Response keys seen: `aggregations.status`, `recent-stories`, `computed-at`, `filter-hash`
- Response structure:
```json
{
  "aggregations": {
    "status": {
      "all": 0,
      "open": 0,
      "draft": 0,
      "needs-approval": 0,
      "pending-approval": 0,
      "published": 0,
      "scheduled": 0,
      "failed": 0
    }
  },
  "recent-stories": ["uuid"],
  "computed-at": 0,
  "filter-hash": "string"
}
```

### 4) Workspace Saved Filters (Default)
- Endpoint: `GET /api/workspace/filters/default`
- Seen in: workspace load and filters panel
- Purpose: Fetches default saved filter set (observed response was `null` in this workspace)
- Response structure (observed):
```json
null
```

### 5) Author Lookup
- Endpoint: `GET /api/author?limit={n}&fields=id,name,email`
- Seen in: workspace load and filters panel
- Purpose: Author selector/autocomplete data
- Response structure (observed):
```json
[
  {
    "id": 0,
    "name": "string",
    "email": "string"
  }
]
```

### 6) Realtime Token
- Endpoint: `GET /api/ably-token`
- Seen in: story editor load
- Purpose: Issues Ably token for CMS realtime presence/events
- Response structure (observed):
```json
{
  "token": "string",
  "keyName": "string",
  "issued": 0,
  "expires": 0,
  "capability": "{\"[*]*\":[\"*\"]}",
  "clientId": "string"
}
```

### 7) Content Templates
- Endpoint: `GET /api/content-templates`
- Seen in: story editor load
- Purpose: Returns template definitions and field validation config (e.g., `listicle`, `video`, `text`)
- Response structure (observed):
```json
{
  "templates": {
    "story": {
      "listicle": {
        "name": "Listicle",
        "slug": "listicle",
        "content-type": "story",
        "id": 0,
        "toggle": true,
        "config": {
          "fields": {}
        }
      }
    }
  }
}
```

### 8) Social Metadata for Story
- Endpoint: `POST /api/social`
- Example body: `{"story-id":"<id>","needed":["social-accounts","social-cards"]}`
- Seen in: story editor load
- Purpose: Fetches social account/card data for selected story
- Response structure (observed):
```json
{
  "social-accounts": [],
  "social-cards": []
}
```

### 9) Story Version Save (Live Editing)
- Endpoint: `POST /api/story/{story-id}/story-version?format=itsman-x`
- Seen in: story editor while editing and blurring/saving fields
- Purpose: Persists live edits as a new story version (draft/version layer)
- Observed behavior (validated in dh-sandbox on 2026-02-24):
- Editor first loads current story using `GET /api/story/{story-id}?format=itsman-x`.
- On edit, CMS posts a full story payload (not only changed keys) to `story-version`.
- Server returns `201` with updated `story` data.
- Reverting a value and blurring triggers another `story-version` save.
- Response structure (observed, simplified):
```json
{
  "story": {
    "id": "uuid",
    "headline": "string",
    "slug": "string",
    "hero-image": {},
    "cards": [],
    "tree": []
  },
  "version-id": "uuid|string",
  "updated-at": 0
}
```

### Live Editing Persistence Note
- Live edits are visible immediately in CMS editor APIs (`GET /api/story/{id}?format=itsman-x` and save response).
- This save is version-level persistence; public website visibility still depends on publish state/workflow.

## Template-Wise Response Variance (`/api/story/{id}?format=itsman-x`)

### Verification Context
- Verified in authenticated CMS session on `dh-sandbox` on 2026-02-24.
- Compared templates: `text`, `listicle`, `live-blog`, `video`, `photo`, `visual-story`, `embed`, `sponsored`.

### What Stays Stable
- Top-level story object keys are largely consistent across templates (core editorial fields, `tree`, `cards`, `story-elements`, `metadata`, `seo`, publish/status fields).
- Content model remains normalized:
- `story.tree`: ordered card references.
- `story.cards`: object map keyed by card id.
- `story.story-elements`: object map keyed by element id.
- Card `tree` nodes reference element IDs from `story.story-elements`.

### What Changes By Template
- `story.story-template` value changes per template.
- Story/card volume changes by template:
- `listicle` and `live-blog` usually have many cards.
- `text`, `video`, `embed`, `sponsored` often have fewer cards.
- Element-type mix in `story.story-elements` changes significantly:
- `listicle`: mostly `title`, `text`, `image`, plus `composite:image-gallery`.
- `live-blog`: `image`, `text`, `title`, `jsembed`, `youtube-video`.
- `video`: primarily `youtube-video`.
- `photo` / `visual-story`: image-heavy structures.
- Template-specific card keys may appear:
- `listicle` cards include `card-type` (e.g., introduction/item cards).
- `live-blog` cards include `card-event-at`.
- Some templates include additional `metadata.story-attributes`.

### Integration Guidance
- Do not assume `cards` is a list; in `itsman-x` response it is an object map.
- Parse by references:
- iterate `story.tree` to get ordered cards,
- resolve card via `story.cards[content-id]`,
- resolve elements via card `tree` IDs in `story.story-elements`.
- Make extraction logic template-aware for element types and optional card fields (`card-type`, `card-event-at`, etc.).

### Endpoint Note
- In this CMS sandbox session, `GET /api/v1/stories/{id}` returned `404` for sampled story IDs.
- Template-variance validation above is based on `GET /api/story/{id}?format=itsman-x`.

## Template-Wise Variance (`/api/v1/stories*`)

### Domain/Context Requirement
- `api/v1/stories*` is website-domain API, not CMS-domain API in this setup.
- On CMS domain (`dh-sandbox.quintype.com`), tested `api/v1/stories`, `api/v1/stories-by-slug`, `api/v1/stories/{id}` returned `404`.
- On website domain (`dh-sandbox-web.quintype.io`, derived from CMS route config / "Go to story"), same endpoints returned `200`.

### Endpoints Verified
- `GET /api/v1/stories/{id}`
- `GET /api/v1/stories-by-slug?slug={slug}`
- `GET /api/v1/stories?limit={n}`

### Response Shape Notes
- `GET /api/v1/stories/{id}` and `GET /api/v1/stories-by-slug` return `{"story": {...}}`.
- `GET /api/v1/stories?limit={n}` returns `{"stories": [...]}`.
- In `api/v1` story payload, `cards` is an array and each card usually carries `story-elements` inline.
- This differs from `itsman-x` where `cards` and `story-elements` are object maps resolved via tree references.

### Template Variance Observed (dh-sandbox-web, 2026-02-24)
- Top-level keys are mostly consistent across templates.
- Template-specific additions/removals were observed:
- `live-blog` had extra keys like `hero-image-url`, `last-updated-by`, `linked-stories`.
- Some templates lacked `last-correction-published-at`.
- Card-level template fields:
- `listicle` cards include `card-type`.
- `live-blog` cards include `card-event-at`.
- Element-type distribution differs by template:
- `text`: mostly `text` + `jsembed`
- `listicle`: `title` + `text` + `image`/`composite`
- `live-blog`: `title` + `text` + `image` + `jsembed` + `youtube-video`
- `video`: mostly `youtube-video`
- `photo` / `visual-story`: image-heavy, with possible `composite`/`youtube-video`

### Integration Guidance For Extension
- Resolve domain first:
- CMS page -> use route config `publisher.website-url` (or "Go to story" URL) for `api/v1/stories*`.
- Do not call `api/v1/stories*` on CMS domain in this environment.
- For `api/v1`, parse from `story.cards[]` and `card.story-elements[]`.
- Keep template-aware handling for optional card keys (`card-type`, `card-event-at`) and varying element types.

## CMS vs FE Story Response Shapes

### 1) CMS Story API Shape (normalized)
- Endpoint: `GET /api/story/{story-id}?format=itsman-x`
- Domain: CMS/editor domain (example: `dh-sandbox.quintype.com`)
- Structural pattern:
```json
{
  "story": {
    "id": "uuid",
    "story-template": "text|listicle|live-blog|...",
    "tree": [
      {
        "content-id": "card-id",
        "content-type": "card",
        "version-id": "uuid"
      }
    ],
    "cards": {
      "card-id": {
        "id": "card-id",
        "tree": ["story-element-id-1", "story-element-id-2"],
        "metadata": {}
      }
    },
    "story-elements": {
      "story-element-id-1": {
        "id": "story-element-id-1",
        "type": "text|title|image|jsembed|youtube-video|composite",
        "text": "<p>...</p>"
      }
    }
  }
}
```

### 2) FE Story APIs Shape (denormalized)
- Endpoints:
- `GET /api/v1/stories/{story-id}`
- `GET /api/v1/stories-by-slug?slug={slug}`
- Domain: website/frontend domain (example: `dh-sandbox-web.quintype.io`)
- Structural pattern:
```json
{
  "story": {
    "id": "uuid",
    "story-template": "text|listicle|live-blog|...",
    "cards": [
      {
        "id": "card-id",
        "metadata": {},
        "story-elements": [
          {
            "id": "story-element-id-1",
            "type": "text|title|image|jsembed|youtube-video|composite",
            "text": "<p>...</p>"
          }
        ]
      }
    ]
  }
}
```

### 3) Story List API Shape
- Endpoint: `GET /api/v1/stories?limit={n}`
- Domain: website/frontend domain
- Structural pattern:
```json
{
  "stories": [
    {
      "id": "uuid",
      "headline": "string",
      "slug": "string",
      "story-template": "string"
    }
  ]
}
```

### Practical Parsing Rule
- CMS (`itsman-x`): resolve by references (`story.tree` -> `story.cards` -> card `tree` -> `story.story-elements`).
- FE (`api/v1`): iterate directly (`story.cards[]` -> `card.story-elements[]`).

## Per-Template Response Shapes (CMS and FE)

### Scope
- Observed in dh-sandbox / dh-sandbox-web on 2026-02-24.
- Templates covered: `text`, `listicle`, `live-blog`, `video`, `photo`, `visual-story`, `embed`, `sponsored`.
- Snippets below show structural shape and template-specific keys, not full payloads.

### `text`
- CMS (`/api/story/{id}?format=itsman-x`)
```json
{
  "story": {
    "story-template": "text",
    "cards": {
      "card-id": {
        "tree": ["el-text-id", "el-jsembed-id"]
      }
    },
    "story-elements": {
      "el-text-id": { "type": "text" },
      "el-jsembed-id": { "type": "jsembed" }
    }
  }
}
```
- FE (`/api/v1/stories/{id}` or `/api/v1/stories-by-slug`)
```json
{
  "story": {
    "story-template": "text",
    "cards": [
      {
        "story-elements": [
          { "type": "text" },
          { "type": "jsembed" }
        ]
      }
    ]
  }
}
```

### `listicle`
- CMS
```json
{
  "story": {
    "story-template": "listicle",
    "cards": {
      "card-id": {
        "card-type": "introduction|item",
        "tree": ["el-title-id", "el-text-id", "el-image-id"]
      }
    },
    "story-elements": {
      "el-title-id": { "type": "title" },
      "el-text-id": { "type": "text" },
      "el-image-id": { "type": "image" },
      "el-composite-id": { "type": "composite", "subtype": "image-gallery" }
    }
  }
}
```
- FE
```json
{
  "story": {
    "story-template": "listicle",
    "cards": [
      {
        "card-type": "introduction|item",
        "story-elements": [
          { "type": "title" },
          { "type": "text" },
          { "type": "image" },
          { "type": "composite", "subtype": "image-gallery" }
        ]
      }
    ]
  }
}
```

### `live-blog`
- CMS
```json
{
  "story": {
    "story-template": "live-blog",
    "cards": {
      "card-id": {
        "card-event-at": 0,
        "tree": ["el-title-id", "el-text-id", "el-image-id", "el-embed-id"]
      }
    },
    "story-elements": {
      "el-title-id": { "type": "title" },
      "el-text-id": { "type": "text" },
      "el-image-id": { "type": "image" },
      "el-embed-id": { "type": "jsembed|youtube-video|composite" }
    }
  }
}
```
- FE
```json
{
  "story": {
    "story-template": "live-blog",
    "linked-stories": [],
    "cards": [
      {
        "card-event-at": 0,
        "story-elements": [
          { "type": "title" },
          { "type": "text" },
          { "type": "image" },
          { "type": "jsembed|youtube-video|composite" }
        ]
      }
    ]
  }
}
```

### `video`
- CMS
```json
{
  "story": {
    "story-template": "video",
    "cards": {
      "card-id": {
        "tree": ["el-video-id"]
      }
    },
    "story-elements": {
      "el-video-id": { "type": "youtube-video" }
    }
  }
}
```
- FE
```json
{
  "story": {
    "story-template": "video",
    "cards": [
      {
        "story-elements": [
          { "type": "youtube-video" }
        ]
      }
    ]
  }
}
```

### `photo`
- CMS
```json
{
  "story": {
    "story-template": "photo",
    "cards": {
      "card-id": {
        "tree": ["el-image-id", "el-gallery-id"]
      }
    },
    "story-elements": {
      "el-image-id": { "type": "image" },
      "el-gallery-id": { "type": "composite", "subtype": "image-gallery" }
    }
  }
}
```
- FE
```json
{
  "story": {
    "story-template": "photo",
    "cards": [
      {
        "story-elements": [
          { "type": "image" },
          { "type": "composite", "subtype": "image-gallery" }
        ]
      }
    ]
  }
}
```

### `visual-story`
- CMS
```json
{
  "story": {
    "story-template": "visual-story",
    "cards": {
      "card-id": {
        "tree": ["el-image-id", "el-video-id", "el-gallery-id"]
      }
    },
    "story-elements": {
      "el-image-id": { "type": "image" },
      "el-video-id": { "type": "youtube-video" },
      "el-gallery-id": { "type": "composite", "subtype": "image-gallery" }
    }
  }
}
```
- FE
```json
{
  "story": {
    "story-template": "visual-story",
    "cards": [
      {
        "story-elements": [
          { "type": "image" },
          { "type": "youtube-video" },
          { "type": "composite", "subtype": "image-gallery" }
        ]
      }
    ]
  }
}
```

### `embed`
- CMS
```json
{
  "story": {
    "story-template": "embed",
    "cards": {
      "card-id": {
        "tree": ["el-text-id", "el-image-id"]
      }
    },
    "story-elements": {
      "el-text-id": { "type": "text", "subtype": "also-read|cta|none" },
      "el-image-id": { "type": "image" }
    }
  }
}
```
- FE
```json
{
  "story": {
    "story-template": "embed",
    "linked-stories": [],
    "cards": [
      {
        "story-elements": [
          { "type": "text", "subtype": "also-read|cta|none" },
          { "type": "image" }
        ]
      }
    ]
  }
}
```

### `sponsored`
- CMS
```json
{
  "story": {
    "story-template": "sponsored",
    "cards": {
      "card-id": {
        "tree": ["el-text-id", "el-image-id"]
      }
    },
    "story-elements": {
      "el-text-id": { "type": "text" },
      "el-image-id": { "type": "image" }
    },
    "metadata": {
      "story-attributes": {}
    }
  }
}
```
- FE
```json
{
  "story": {
    "story-template": "sponsored",
    "cards": [
      {
        "story-elements": [
          { "type": "text" },
          { "type": "image" }
        ]
      }
    ],
    "metadata": {
      "story-attributes": {}
    }
  }
}
```

### Notes
- FE top-level key set can vary slightly by template (example observed: `live-blog` includes `linked-stories`; some templates miss `last-correction-published-at`).
- Treat these as template-aware shapes with optional fields, not strict schemas.

## Workspace/All Template Coverage (Validated on 2026-02-25)

### Filter Behavior (Workspace)
- Route used: `https://deccanherald.quintype.com/workspace/all`
- Effective template filter key in `POST /api/workspace` request body: `type: "<template>"`
- Also observed in UI traffic while selecting template: `template`, `post-filter-template`, and `post-filter-story-templates`.
- For stable API checks, `type` returned expected per-template results.

### Newly Added Template Examples (CMS shape: `/api/story/{id}?format=itsman-x`)
- `book-review` -> `f28a4974-181e-444a-a051-06dd066b5f09`
  - `metadata` includes: `book-title`, `book-author`, `book-publisher`
  - `story-elements` seen: `text`
- `brandspot-with-no-ad` -> `dc5d5eb8-fab3-40f7-92cd-d89e1d908d7c`
  - `story-elements` seen: `image`, `text`, `jsembed`, `data`
- `budget-expectations` -> `fdf4b48b-6e74-4869-bb66-df787be976a4`
  - `story-elements` seen: `text`
- `immersive` -> `664b458b-8ba0-40ef-81a2-a922d859496d`
  - `story-elements` seen: `jsembed`
- `interview` -> `a538003b-4f45-42df-9e2d-3126d991d67f`
  - multi-card structure observed
  - `story-elements` seen: mostly `text`
- `podcast` -> `0b89e097-60a8-4d47-b235-0964a387dd1f`
  - `metadata` includes: `imported-card-id`
  - `story-elements` seen: `jsembed`, `text`
- `syndicated` -> `5bc39219-5d11-4d44-b8a4-8100273b3378`
  - `story-elements` seen: `text`
- `video-playlist` -> `73d9d6e9-b142-4054-bde5-869156999222`
  - `story-elements` seen: `jsembed`

### Templates Still Not Returned In Current Workspace Data
- `all`
- `breaking-news`
- `news-elsewhere`
- `publication`
- `push-notification`
- `review`
- `story-listicle`

### CMS Shape Consistency (Across all found templates)
- Top-level shape remained consistent (`story` object; ~66 top keys in sampled responses).
- `cards` remained an object-map keyed by card-id.
- Common card key union:
  - `card-added-at`, `card-updated-at`, `content-id`, `content-version-id`, `id`, `metadata`, `status`, `tree`, `version`
- Template-specific card key exception observed:
  - `live-blog` includes `card-event-at`

### All Configured Templates: Shape Coverage Matrix

| Template | Sample Story ID (workspace/all) | CMS Shape Status | Cards | Element Types Seen | Special Notes |
| --- | --- | --- | --- | --- | --- |
| `all` | N/A | Not found | N/A | N/A | No story with `story-template=all` returned |
| `book-review` | `f28a4974-181e-444a-a051-06dd066b5f09` | Verified | 1 | `text` | `metadata`: `book-title`, `book-author`, `book-publisher` |
| `brandspot-client-story` | `3751b77d-b452-47ce-8673-3e3414ac1e3c` | Verified | 1 | `text`, `image` | `metadata` includes `place/dateline` in sample |
| `brandspot-with-no-ad` | `dc5d5eb8-fab3-40f7-92cd-d89e1d908d7c` | Verified | 1 | `image`, `text`, `jsembed`, `data` | Rich mixed-content template |
| `breaking-news` | N/A | Not found | N/A | N/A | No sample returned by template filter |
| `budget-expectations` | `fdf4b48b-6e74-4869-bb66-df787be976a4` | Verified | 1 | `text` | Draft sample |
| `dh-exclusive` | `ef6c1158-2a71-4826-b8e5-2e32b1d16017` | Verified | 2 | `text` | Multi-card text structure in sample |
| `embed` | `a08c3e3d-d545-4a43-ad67-de2dce2cc8c0` | Verified | 1 | `text`, `jsembed` | Embed + copy pattern |
| `gadget-review` | `904a440e-0759-428b-8e84-ff35ce052d00` | Verified | 1 | `text`, `image` | `metadata`: `device-name`, `gadget-rating`, `pros`, `cons`, `specs` |
| `horoscope` | `59dacf42-0cb1-494c-8681-288b83a33072` | Verified | 1 | `text` | `metadata` has zodiac keys (`aries`, `taurus`, etc.) |
| `immersive` | `664b458b-8ba0-40ef-81a2-a922d859496d` | Verified | 1 | `jsembed` | Immersive embed-driven sample |
| `interview` | `a538003b-4f45-42df-9e2d-3126d991d67f` | Verified | 11 | `text` | High card count (Q/A style structure) |
| `listicle` | `244a1dcb-5afa-4e9b-8785-798d3614210e` | Verified | 10 | `title`, `jsembed`, `text` | Card-per-item style in sample |
| `live-blog` | `feb39d64-6e25-415f-9e81-3c2e187e16f1` | Verified | 4 | `title`, `text`, `jsembed` | Card key includes `card-event-at`; `metadata.story-attributes` present |
| `movie-review` | `c763b7a2-78f2-4a99-8e0c-6ed2e3aaa8a7` | Verified | 1 | `text` | `metadata`: `movie-name`, `movie-director`, `movie-casting`, `movie-rating`, `release-year` |
| `news-briefs` | `eedc9697-8e20-45d1-864f-7ddc59b89ab1` | Verified | 10 | `text`, `image` | Multi-item brief layout |
| `news-elsewhere` | N/A | Not found | N/A | N/A | No sample returned by template filter |
| `photo` | `9c6ae37e-d45f-4430-83f5-ef7358675972` | Verified | 4 | `image` | Image-first template |
| `podcast` | `0b89e097-60a8-4d47-b235-0964a387dd1f` | Verified | 1 | `jsembed`, `text` | `metadata` includes `imported-card-id` |
| `publication` | N/A | Not found | N/A | N/A | No sample returned by template filter |
| `push-notification` | N/A | Not found | N/A | N/A | No sample returned by template filter |
| `review` | N/A | Not found | N/A | N/A | No sample returned by template filter |
| `sponsored` | `5d2dfc78-eb37-431f-9930-a1a544d4dd62` | Verified | 1 | `text`, `image` | Standard sponsored body + image |
| `story-listicle` | N/A | Not found | N/A | N/A | No sample returned by template filter |
| `syndicated` | `5bc39219-5d11-4d44-b8a4-8100273b3378` | Verified | 1 | `text` | Syndicated template sample validated |
| `text` | `3b9f1d12-cdbd-4779-9654-d1ad91d0d0b0` | Verified | 1 | `text` | Baseline template shape |
| `video` | `4eeffd81-7125-408a-813c-30bd384a06a2` | Verified | 1 | `youtube-video`, `text` | Video + supporting copy in sample |
| `video-playlist` | `73d9d6e9-b142-4054-bde5-869156999222` | Verified | 1 | `jsembed` | Playlist represented as embed in sample |
| `visual-story` | `6b1fe2d3-ede4-414e-86ac-4984b58bf2c2` | Verified | 7 | `image` | Visual-slide style image structure |

### Matrix Notes
- All verified templates above were fetched read-only from `GET /api/story/{id}?format=itsman-x`.
- Template filter requests were executed from `workspace/all` context without opening story edit mode.
- "Not found" means no matching sample story was returned for that template in current workspace data/time window.

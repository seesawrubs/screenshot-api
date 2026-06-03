# API Reference — Screenshot API v1

**Base URL (production)**: `https://your-domain.vercel.app`

**Current version**: `/api/v1`

---

## Endpoint

### `GET /api/v1/screenshot`

Takes a public URL and returns a PNG screenshot of the rendered page.

#### Authentication

All requests **must** include the header:

```
x-api-key: sk_live_your_key_here
```

- Key is looked up in the `api_keys` table.
- If the key does not exist → `401 Unauthorized`
- If `requests_used >= requests_limit` → `429 Too Many Requests`

#### Query Parameters

| Parameter | Type   | Required | Description                          | Example                     |
|-----------|--------|----------|--------------------------------------|-----------------------------|
| `url`     | string | Yes      | The fully qualified URL to capture   | `https://example.com`       |

**v1 is intentionally minimal**. Additional options (`width`, `height`, `fullPage`, `format`, `delay`) are planned for future versions but not implemented yet.

#### Success Response

- **Status**: `200 OK`
- **Content-Type**: `image/png`
- **Body**: Raw PNG image bytes

The response can be used directly in an `<img>` tag (if you proxy the header) or saved to disk.

Example curl that saves the file:

```bash
curl -H "x-api-key: sk_live_xxx" \
     -o screenshot.png \
     "https://your-domain.vercel.app/api/v1/screenshot?url=https://vercel.com"
```

#### Error Responses

All errors return JSON with a consistent shape:

```json
{
  "error": "Short error code or message",
  "message": "Human readable explanation"
}
```

| Status | Error example               | Meaning                                      | Common cause                          |
|--------|-----------------------------|----------------------------------------------|---------------------------------------|
| 400    | `missing_url`               | `?url` query parameter is required           | Forgot the parameter                  |
| 400    | `invalid_url`               | URL is not http/https or malformed           | `url=ftp://...` or `url=example.com`  |
| 401    | `missing_api_key`           | `x-api-key` header not present               | Header missing                        |
| 401    | `invalid_api_key`           | Key does not exist in database               | Typo or revoked key                   |
| 429    | `rate_limit_exceeded`       | `requests_used` has reached `requests_limit` | Key is out of quota                   |
| 500    | `internal_error`            | Unexpected server error                      | Chromium crash, etc.                  |
| 502    | `capture_failed`            | Screenshot generation failed                 | Site blocks bots, timeout, etc.       |

#### Example Error Response

```json
{
  "error": "rate_limit_exceeded",
  "message": "This API key has reached its request limit."
}
```

---

## Complete Examples

### cURL

```bash
curl -H "x-api-key: sk_live_your_key" \
     "https://your-domain.vercel.app/api/v1/screenshot?url=https://example.com" \
     --output example.png
```

### JavaScript (fetch) — Browser or Node

```ts
const url = "https://example.com";
const apiKey = "sk_live_your_key";

const res = await fetch(
  `https://your-domain.vercel.app/api/v1/screenshot?url=${encodeURIComponent(url)}`,
  {
    headers: {
      "x-api-key": apiKey,
    },
  }
);

if (!res.ok) {
  const err = await res.json();
  throw new Error(err.message);
}

const blob = await res.blob();
const imageUrl = URL.createObjectURL(blob);

// Use in <img src={imageUrl} />
```

### Node.js (with file write)

```ts
import { writeFile } from "node:fs/promises";

const res = await fetch(
  `https://.../api/v1/screenshot?url=${encodeURIComponent("https://example.com")}`,
  { headers: { "x-api-key": "sk_live_..." } }
);

if (!res.ok) throw new Error("Failed");

const buffer = Buffer.from(await res.arrayBuffer());
await writeFile("screenshot.png", buffer);
```

---

## Usage & Limits

- Limits are **per API key** and stored in the `requests_limit` column.
- The counter (`requests_used`) is incremented by the middleware on every request that passes authentication — even if the screenshot later fails.
- There is no automatic monthly reset in v1. You can manually reset a key with:

```sql
update public.api_keys
set requests_used = 0
where key = 'sk_live_xxx';
```

---

## Idempotency & Caching

v1 has **no caching**. Every call produces a fresh screenshot.

If you need caching for your use case, implement it on the client side (store the PNG) or ask for a future feature (signed image URLs + CDN).

---

## Security & Best Practices

- Keep your `x-api-key` secret. Do not commit it to git or expose it in client-side code that ships to browsers (unless you proxy the call through your own backend).
- The API currently performs only basic URL validation. Do not pass untrusted user input directly from a public form without additional controls.
- Sites that heavily use JavaScript or have Cloudflare / anti-bot protection may return partial or failed screenshots.

---

## Versioning

The path contains `/v1/`. Future incompatible changes will live under `/v2/`.

We intend to keep `/v1/screenshot` stable for a long time.

---

## Roadmap (non-binding)

Possible future additions (only if requested):
- Additional query params (`width`, `height`, `fullPage`, `waitUntil`)
- JPEG + WebP output
- `POST` body support for complex options
- Per-minute / burst rate limiting
- Usage webhooks
- Signed / time-limited image URLs (so you can embed screenshots safely)

---

See also:
- [PLAN.md](./PLAN.md) — architecture and implementation approach
- [DATABASE.md](./DATABASE.md) — schema and Supabase instructions

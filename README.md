# blog-cli

Supabase blog management CLI for OpenClaw AI agent workflows.

This CLI manages posts in a `posts` table with support for blog posts, case studies, and news content.

## Requirements

- Node.js 18+
- Supabase project URL and service role key

## Install (Local Development)

```bash
npm install
npm run build
```

Run from source:

```bash
npm run dev -- --help
```

Run built CLI:

```bash
node dist/index.js --help
```

## Environment

Required:

- `SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY`

Copy the template and fill in values:

```bash
cp .env.example .env
```

## Output Contract

Every command returns JSON.

- Success: `{"success": true, ...}`
- Failure: `{"success": false, "error": "message"}`

Exit codes:

- `0`: success
- `1`: API/application error
- `2`: config/auth error

## Commands

### doctor

```bash
blog-cli doctor
```

Runs preflight checks for Node version, env vars, Supabase reachability, and log dir writability.

### create

```bash
blog-cli create \
  --type blog \
  --title "How Business Owners Should Think About Their Mortgage" \
  --slug "business-owner-mortgage-basics" \
  --body-file ./post.html \
  --tags "business-owners,mortgage-basics"
```

### update

```bash
blog-cli update --slug "business-owner-mortgage-basics" --status published
```

```bash
blog-cli update --id "uuid-here" --body-file ./updated.html
```

### publish / unpublish

```bash
blog-cli publish --slug "business-owner-mortgage-basics"
blog-cli unpublish --slug "business-owner-mortgage-basics"
```

### list

```bash
blog-cli list
blog-cli list --type blog --status published
```

### get

```bash
blog-cli get --slug "business-owner-mortgage-basics"
blog-cli get --id "uuid-here"
```

### delete

```bash
blog-cli delete --slug "business-owner-mortgage-basics" --confirm
```

### import-csv

```bash
blog-cli import-csv --file ./posts.csv --type case-study
blog-cli import-csv --file ./posts.csv --type blog --dry-run
```

Required CSV columns:

- `title`
- `slug`

Tags may be comma-separated or JSON array string.

Import behavior:

- Updates existing row when slug exists with same `type`
- Creates draft row when slug does not exist
- Skips row when slug exists with a different `type`

## Testing

Run all tests:

```bash
npm test
```

Type check:

```bash
npm run typecheck
```

Build:

```bash
npm run build
```

## Logging

Logs are written to:

`~/.blog-cli/logs/`

Each log line includes timestamp, command, status, and non-null resource IDs.
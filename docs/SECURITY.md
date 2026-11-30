# Security scope and local verification
NetPulse development scope is the local project and its dedicated database. Do not expose the localhost application, PostgreSQL, or Ollama merely to enable hosted scanning.

Implemented controls: JWT algorithm/issuer/audience/expiry validation, ownership filters, separate opaque hashed device credentials, rotation and archive revocation, parameterized SQL, atomic incident evaluation and deduplication, strict input validation, capped body/list sizes, in-memory rate limiting, Helmet, no-store responses, generic internal errors, private .env, audit history.

Local security tests use a separate netpulse_test database. The original system PostgreSQL cluster was not started or modified. Production dependency audit after compatible npm audit remediation: see .netpulse-state/npm-audit-final.json. Development-only advisories may remain; do not run npm audit fix --force without reviewing its potentially incompatible changes.

Optional Ollama source review: node scripts/ollama-review.js, after user starts the local Ollama service and confirms the model is installed. No public tunnel and no automatic execution of model suggestions. The local Strix CLI is absent; hosted Strix authentication could not be completed by the connector, so no Strix penetration test is claimed.

Before a public deployment: configure TLS, least-privilege runtime DB role, backup/restore, distributed rate limits, traffic monitoring, data retention, and authenticated or disabled API documentation. Review dependency advisories again. Single-node local MVP is not a production security certification.

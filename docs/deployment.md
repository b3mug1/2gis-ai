# Deployment

## Local development

1. Copy `.env.example` to `.env`.
2. Start PostgreSQL and Redis with `docker compose up -d postgres redis`.
3. Apply the database migration with `uv run alembic upgrade head`.
4. Run the API with `uv run cityguide-api`.

## Docker

Build and run the full stack with:

```bash
docker compose up --build
```

## Production notes

Set `TOKENHARBOR_API_KEY` on the API server for DeepSeek V4.1 Flash through TokenHarbor. The API requires this key at startup, and the deployment archive excludes provider keys.

Register `https://maps.b3mug1.dev/callback/google` as an authorized redirect URI for the Google OAuth client used by the API. Set the Authorization callback URL for the GitHub OAuth app to `https://maps.b3mug1.dev/callback/github`. The frontend builds these URLs from its origin. Verify the provider settings when the production domain changes.

- Keep secrets in a secret manager, not in `.env`.
- Set `TOKENHARBOR_API_KEY` on the API server to use DeepSeek V4.1 Flash through TokenHarbor. The deployment archive excludes provider keys.
- Run Alembic migrations before deploying the API.
- Put the service behind a reverse proxy with TLS termination.
- Rotate JWT and API keys periodically.

## GitHub Actions deployment

Pushes to `master` run backend formatting, lint, tests, and a frontend production build. A
successful run deploys the exact commit to the production EC2 instance and verifies the public
health endpoint. Pull requests run checks but do not deploy.

Configure these repository settings under **Settings → Secrets and variables → Actions**:

- Secret `QALAMAP_DEPLOY_KEY`: the dedicated SSH private key used by the deployment workflow.
- Variable `QALAMAP_DEPLOY_KNOWN_HOST`: the pinned `ssh-ed25519` known-hosts line for the EC2
  host.

The matching public key on EC2 is restricted to the root-owned `/usr/local/sbin/qalamap-deploy`
receiver. It accepts a Git archive over standard input, rejects unsafe paths and environment files,
then runs the deployment script from that commit. The instance's `.env` file and persistent database
volumes are not included in the deployment archive.

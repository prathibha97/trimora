# Deployment — P09

The initial target is two independently runnable processes from the same module: API and worker, plus PostgreSQL and shared private storage. Keep the frontend on its existing Vercel project with Root Directory `apps/web`. The backend shares the repository, not necessarily its hosting or release lifecycle. No backend host or paid resource has been selected or provisioned.

Before writing deployment files:

- Choose the codec and its native build/runtime requirements.
- Build API and worker container images with only required runtime libraries.
- Give both processes access to the same storage namespace; two isolated local disks are not shared storage.
- Run schema migrations as an explicit release step, once.
- Configure database TLS, CORS for the real frontend origin, secrets, limits, and session/download expiry.
- Check runtime health/readiness, graceful shutdown, crash recovery, backups, and cleanup schedules.
- Keep worker concurrency and codec internal threads within the CPU/memory budget.
- Run the acceptance matrix before changing the frontend from mock to remote.

Add Docker/Compose/CI files when they actually work. A container that starts the current scaffold binary will intentionally exit rather than claim readiness.

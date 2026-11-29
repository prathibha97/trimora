# Shared packages

Reserved for code with real consumers, such as generated API clients/types after the contract is implemented. No artificial UI/config package is needed while one web app owns those concerns.

The Go module remains in `apps/api`. Do not publish Go internals as npm dependencies or create a root go.work file for a single Go module. API/worker binaries can still be deployed independently from this repository.

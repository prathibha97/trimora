.DEFAULT_GOAL := help
.PHONY: help fmt vet test race check build run-api run-worker
help:
	@echo "Trimora backend scaffold: start with TODO.md"
	@echo "make fmt | vet | test | race | check | build"
	@echo "run-api and run-worker intentionally exit until their TODOs are implemented"
fmt:
	go fmt ./...
vet:
	go vet ./...
test:
	go test ./...
race:
	go test -race ./...
check: vet test
build:
	mkdir -p bin
	go build -o bin/trimora-api ./cmd/api
	go build -o bin/trimora-worker ./cmd/worker
run-api:
	go run ./cmd/api
run-worker:
	go run ./cmd/worker

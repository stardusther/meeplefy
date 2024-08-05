.PHONY: help

.DEFAULT_GOAL := help
PROJECTNAME := meeplefy
UID := $(shell id -u)
GID := $(shell id -g)
PROJECTNAME_DEV := $(PROJECTNAME)-dev
COMPOSE_DEV := env UID=${UID} GID=${GID} docker compose -p $(PROJECTNAME_DEV) -f docker-compose.yml

help: ## This help.
	@awk 'BEGIN {FS = ":.*?## "} /^[a-zA-Z0-9_-]+:.*?## / {printf "\033[36m%-30s\033[0m %s\n", $$1, $$2}' $(MAKEFILE_LIST)

build: ## Build development containers for services (backend, frontend, ...)
	$(COMPOSE_DEV) build
up: ## Run development containers for all services
	$(COMPOSE_DEV) up

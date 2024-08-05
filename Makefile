.PHONY: help

.DEFAULT_GOAL := help
PROJECTNAME := meeplefy
runner=$(shell whoami)

PROJECTNAME_DEV := $(PROJECTNAME)-dev
COMPOSE_DEV := env UID=${UID} GID=${GID} docker compose -p $(PROJECTNAME_DEV) -f docker-compose.yml

help: ## This help.
	@awk 'BEGIN {FS = ":.*?## "} /^[a-zA-Z0-9_-]+:.*?## / {printf "\033[36m%-30s\033[0m %s\n", $$1, $$2}' $(MAKEFILE_LIST)

build: ## Build development containers for services (backend, frontend, ...)
	$(COMPOSE_DEV) build
up: ## Run development containers for all services
	$(COMPOSE_DEV) up
api-newapp: ## Create new app in backend. Expects name argument (i.e.: make api-newapp name=xxxxx)
	$(COMPOSE_DEV) run --rm backend python manage.py startapp '$(name)'
	sudo chown -R $(runner):$(runner) ./backend/src/$(name)
	touch ./backend/src/$(name)/serializers.py
	touch ./backend/src/$(name)/urls.py
	mkdir ./backend/src/$(name)/validators
	touch ./backend/src/$(name)/validators/__init__.py
api-makemigrations: ## Run Django's manage.py 'makemigrations' command
	$(COMPOSE_DEV) run --rm api python manage.py makemigrations
	sudo chown -R $(runner):$(runner) ./backend/src/
api-mergemigrations: ## Run Django's merge migrations command
	$(COMPOSE_DEV) run --rm api python manage.py makemigrations --merge
	sudo chown -R $(runner):$(runner) ./backend/src/
api-migrate: ## Run backend Django's manage.py 'migrate' command
	$(COMPOSE_DEV) run --rm api python manage.py migrate
	sudo chown -R $(runner):$(runner) ./backend/src/
api-createsuperuser: ## Run backend Django's manage.py 'createsuperuser' command
	$(COMPOSE_DEV) run --rm api python manage.py createsuperuser
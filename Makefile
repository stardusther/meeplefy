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
api-newapp: ## Create new app in backend. Expects name argument (i.e.: make api-newapp name=xxxxx)
	$(COMPOSE_DEV) run --rm backend python manage.py startapp '$(name)'
	sudo chown -R ${UID}:${GID} ./backend/src/$(name)
	touch ./backend/src/$(name)/serializers.py
	touch ./backend/src/$(name)/urls.py
	mkdir ./backend/src/$(name)/validators
	touch ./backend/src/$(name)/validators/__init__.py
	touch ./backend/src/$(name)/tests/__init__.py
api-makemigrations: ## Run Django's manage.py 'makemigrations' command
	$(COMPOSE_DEV) run --rm backend python manage.py makemigrations
	sudo chown -R ${UID}:${GID} ./backend/src/
api-mergemigrations: ## Run Django's merge migrations command
	$(COMPOSE_DEV) run --rm backend python manage.py makemigrations --merge
	sudo chown -R ${UID}:${GID} ./backend/src/
api-migrate: ## Run backend Django's manage.py 'migrate' command
	$(COMPOSE_DEV) run --rm backend python manage.py migrate
	sudo chown -R ${UID}:${GID} ./backend/src/
api-createsuperuser: ## Run backend Django's manage.py 'createsuperuser' command
	$(COMPOSE_DEV) run --rm backend python manage.py createsuperuser
api-test: ## Run api tests
	$(COMPOSE_DEV) run --rm backend python manage.py test $(test_path)
api-pip-compile-dev: ## Generate dev-requirements.txt (only for local development)
	$(COMPOSE_DEV) run --rm backend pip-compile -v --extra dev -o requirements/dev-requirements.txt pyproject.toml
api-pip-compile-prod: ## Generate prod-requirements.txt (for production environments)
	$(COMPOSE_DEV) run --rm backend pip-compile -v --extra prod -o requirements/prod-requirements.txt pyproject.toml
api-pip-compile: api-pip-compile-prod api-pip-compile-dev ## Alias for 'api-pip-compile-prod' and 'api-pip-compile-dev'

down-dev: ## Stop and remove all developer service's containers
	$(COMPOSE_DEV) down --remove-orphans
wipe-dev-api-database: down-dev ## Wipe local api database volumes
	docker volume rm $(PROJECTNAME_DEV)_mariadb_data
install-package:  ## Installs a new package inside the frontend container
	$(COMPOSE_DEV) exec -it frontend yarn add $(pkg)
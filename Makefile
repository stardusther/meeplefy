.PHONY: help

.DEFAULT_GOAL := help
PROJECTNAME := meeplefy
UID := $(shell id -u)
GID := $(shell id -g)

PROJECTNAME_DEV := $(PROJECTNAME)-dev
COMPOSE_DEV := env UID=${UID} GID=${GID} docker compose --env-file .env.local -p $(PROJECTNAME_DEV) -f docker-compose.yml
PROJECTNAME_PROD := $(PROJECTNAME)-prod
COMPOSE_PROD := docker compose --env-file .env.prod -p $(PROJECTNAME_PROD) -f docker-compose.prod.yml
SERVER_USER ?= meeplefy
SERVER_HOST ?= your-server.example.com
DEPLOY_FILE := meeplefy.tar.gz
REMOTE_DIR := ~/meeplefy

package: ## Comprime el proyecto en un archivo .tar.gz para producción
	tar --exclude='./.git' --exclude='./node_modules' --exclude='./frontend/node_modules' \
	    --exclude='*.tar.gz' \
	    -czf $(DEPLOY_FILE) .

deploy: package ## Genera el .tar.gz y lo sube a galeon
	scp $(DEPLOY_FILE) $(SERVER_USER)@$(SERVER_HOST):~


help: ## This help.
	@awk 'BEGIN {FS = ":.*?## "} /^[a-zA-Z0-9_-]+:.*?## / {printf "\033[36m%-30s\033[0m %s\n", $$1, $$2}' $(MAKEFILE_LIST)

build: ## Build development containers for services (backend, frontend, ...)
	$(COMPOSE_DEV) build
up: ## Run development containers for all services
	$(COMPOSE_DEV) up
build-prod: ## Build production containers
	$(COMPOSE_PROD) build

up-prod: ## Run production containers
	$(COMPOSE_PROD) up

down-prod: ## Stop and remove production containers
	$(COMPOSE_PROD) down --remove-orphans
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
api-migrate-prod: ## Run backend Django's manage.py 'migrate' command
	$(COMPOSE_PROD) run --rm backend python manage.py migrate
	sudo chown -R ${UID}:${GID} ./backend/src/
api-createsuperuser: ## Run backend Django's manage.py 'createsuperuser' command
	$(COMPOSE_DEV) run --rm backend python manage.py createsuperuser
api-test: ## Run api tests
	$(COMPOSE_DEV) run --rm backend python manage.py test $(test_path)
api-pip-compile-dev: ## Generate dev-requirements.txt (only for local development)
	$(COMPOSE_DEV) run --rm backend pip-compile -v --extra dev -o requirements/dev-requirements.txt pyproject.toml
api-pip-compile-prod: ## Generate prod-requirements.txt (for production environments)
	$(COMPOSE_PROD) run --rm backend pip-compile -v --extra prod -o requirements/prod-requirements.txt pyproject.toml
api-pip-compile: api-pip-compile-prod api-pip-compile-dev ## Alias for 'api-pip-compile-prod' and 'api-pip-compile-dev'

down-dev: ## Stop and remove all developer service's containers
	$(COMPOSE_DEV) down --remove-orphans
wipe-dev-api-database: down-dev ## Wipe local api database volumes
	docker volume rm $(PROJECTNAME_DEV)_mariadb_data
wipe-prod-api-database: down-dev ## Wipe local api database volumes
	docker volume rm $(PROJECTNAME_PROD)_mariadb_data
install-package:  ## Installs a new package inside the frontend container
	$(COMPOSE_DEV) exec -it frontend yarn add $(pkg)

down-dev: ## Stop and remove all developer service's containers
	$(COMPOSE_DEV) down --remove-orphans

down-prod: ## Stop and remove all production service's containers
	$(COMPOSE_PROD) down --remove-orphans

down: down-dev down-prod ## Stop and remove all containers (dev and prod)

api-populate-dev: ## Populate the development database with initial data
	$(COMPOSE_DEV) run --rm backend python manage.py populate_db

api-populate-prod: ## Populate the production database with initial data
	$(COMPOSE_PROD) run --rm backend python manage.py populate_db

api-update-db-dev: ## Populate the development database with initial data
	$(COMPOSE_DEV) run --rm backend python manage.py update_game_db

api-update-db-prod: ## Populate the production database with initial data
	$(COMPOSE_PROD) run --rm backend python manage.py update_game_db

api-update-prices-dev: ## Populate the production database with initial data
	$(COMPOSE_DEV) run --rm backend python manage.py update_prices

api-update-prices-prod: ## Populate the production database with initial data
	$(COMPOSE_PROD) run --rm backend python manage.py update_prices

tar: ## Comprime el proyecto en un archivo .tar.gz para producción
	tar --exclude='./.git' --exclude='./node_modules' --exclude='./frontend/node_modules' \
	    --exclude='*.tar.gz' \
	    -czf meeplefy.tar.gz .

deploy: tar ## Comprime, sube, descomprime y limpia en galeon
	ssh $(SERVER_USER)@$(SERVER_HOST) "mkdir -p $(REMOTE_DIR)"
	scp $(DEPLOY_FILE) $(SERVER_USER)@$(SERVER_HOST):$(REMOTE_DIR)
	ssh $(SERVER_USER)@$(SERVER_HOST) "\
		cd $(REMOTE_DIR) && \
		tar xzf $(DEPLOY_FILE) && \
		rm $(DEPLOY_FILE)"


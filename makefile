.PHONY: help install dev build start stop clean docker-up docker-down seed reset-db reset-and-seed test-api

# =====================
# Help
# =====================
help:
	@echo "Available commands:"
	@echo "  install         - Install dependencies"
	@echo "  dev             - Start dev (API + Web + Mongo)"
	@echo "  build           - Build web"
	@echo "  start           - Start production web"
	@echo "  seed            - Seed database"
	@echo "  reset-db        - Reset MongoDB volume"
	@echo "  reset-and-seed  - Reset DB + seed data"
	@echo "  docker-up       - Start MongoDB"
	@echo "  docker-down     - Stop MongoDB"
	@echo "  clean           - Clean project"
	@echo "  test-api        - Test API endpoints"

# =====================
# Install
# =====================
install:
	cd api && npm install
	cd web && npm install

# =====================
# Dev (main workflow)
# =====================
dev: docker-up
	@echo "Starting API + Web..."
	@make -j2 dev-api dev-web

dev-api:
	cd api && npm run dev

dev-web:
	cd web && npm run dev

# =====================
# Build
# =====================
build:
	cd web && npm run build

# =====================
# Start production (web only)
# =====================
start: docker-up
	cd web && npm start

# =====================
# Seed database
# =====================
seed: docker-up
	@echo "Seeding database..."
	cd api && npm run seed

# =====================
# Reset DB
# =====================
reset-db:
	@echo "Resetting MongoDB..."
	docker compose down -v
	docker compose up -d

# =====================
# Reset + Seed
# =====================
reset-and-seed: reset-db seed
	@echo "Database reset and seeded 🚀"

# =====================
# Docker
# =====================
docker-up:
	@echo "Starting MongoDB..."
	docker compose up -d

docker-down:
	@echo "Stopping MongoDB..."
	docker compose down

# =====================
# Test API
# =====================
test-api:
	@echo "Testing API endpoints..."
	cd api && node src/script/test-api.js

# =====================
# Clean
# =====================
clean:
	rm -rf api/node_modules
	rm -rf web/node_modules
	rm -rf web/.next
	rm -rf web/out
	docker compose down -v
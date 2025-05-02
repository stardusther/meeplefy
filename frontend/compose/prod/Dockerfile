FROM node:18-bullseye-slim

WORKDIR /app

# Instala dependencias
COPY package.json yarn.lock ./
RUN yarn install --frozen-lockfile

# Copia código y construye el frontend
COPY . .
RUN yarn build

EXPOSE 80

# Lanza el servidor en modo producción
CMD ["npx", "serve", "-s", "dist", "-l", "80"]

# Etapa de construcción
FROM node:18-alpine AS builder

WORKDIR /app

# Copiamos los archivos necesarios para instalar las dependencias
COPY frontend/package.json frontend/yarn.lock ./

# Instalamos las dependencias
RUN yarn install --frozen-lockfile

# Copiamos el resto de la aplicación
COPY frontend/ ./

# Construimos la aplicación usando Vite
RUN yarn build

# Etapa de producción
FROM nginx:stable-alpine

# Copiamos los archivos del build de Vite desde la etapa anterior
COPY --from=builder /app/dist /usr/share/nginx/html

# Copiamos un archivo de configuración para nginx
COPY ./compose/prod/nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]

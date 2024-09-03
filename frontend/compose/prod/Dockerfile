# Etapa 1: Construcción de la aplicación
FROM node:18-alpine AS build

# Establece el directorio de trabajo en /app
WORKDIR /app

# Copia los archivos package.json y yarn.lock
COPY package.json yarn.lock ./

# Instala las dependencias
RUN yarn install --frozen-lockfile

# Copia el resto de los archivos de la aplicación
COPY . .

# Construye la aplicación para producción
RUN yarn build

# Etapa 2: Configuración de Nginx para servir la aplicación
FROM nginx:alpine

# Copia los archivos estáticos desde la etapa de construcción
COPY --from=build /app/dist /usr/share/nginx/html

# Copia la configuración personalizada de Nginx
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Expone el puerto en el que Nginx servirá la aplicación
EXPOSE 80

# Comando por defecto para ejecutar Nginx
CMD ["nginx", "-g", "daemon off;"]

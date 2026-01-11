# Stage build
FROM node:22-alpine AS build

WORKDIR /app

# Copier uniquement package.json et package-lock.json
COPY package*.json ./

# Installer les dépendances
RUN npm ci --omit=dev

# Copier le code source
COPY src ./src
COPY public ./public

# Build React
RUN npm run build

# Stage runtime Nginx
FROM nginx:alpine

COPY --from=build /app/build /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]

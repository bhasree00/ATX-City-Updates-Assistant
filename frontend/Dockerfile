# syntax=docker/dockerfile:1.7
FROM node:24-alpine AS base
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1
COPY frontend/package.json ./package.json
COPY frontend/package-lock.json ./package-lock.json

FROM base AS development
RUN npm ci --ignore-scripts
COPY frontend .
EXPOSE 3000
CMD ["npm", "run", "dev", "--", "--hostname", "0.0.0.0"]

FROM base AS build
RUN npm ci --ignore-scripts
COPY frontend .
RUN npm run build

FROM nginxinc/nginx-unprivileged:alpine AS production
COPY frontend/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/out /usr/share/nginx/html
EXPOSE 8080
CMD ["nginx", "-g", "daemon off;"]

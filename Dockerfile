# Stage 1: Build Vite React + TypeScript
FROM node:22-alpine AS builder
WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .

# Build-time Vite environment variables (opsional, bisa diisi lewat --build-arg)
ARG VITE_PAKET_API_URL=""
ARG VITE_QUESTIONS_API_URL=""
ARG VITE_SUBMIT_API_URL=""
ARG VITE_EXTERNAL_API_KEY=""

ENV VITE_PAKET_API_URL=$VITE_PAKET_API_URL
ENV VITE_QUESTIONS_API_URL=$VITE_QUESTIONS_API_URL
ENV VITE_SUBMIT_API_URL=$VITE_SUBMIT_API_URL
ENV VITE_EXTERNAL_API_KEY=$VITE_EXTERNAL_API_KEY

RUN npm run build

# Stage 2: Serve static files via Nginx
FROM nginx:1.27-alpine AS runner
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=builder /app/dist /usr/share/nginx/html

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]

FROM ghcr.io/cirruslabs/flutter:stable AS frontend_builder

WORKDIR /app/frontend

COPY frontend/pubspec.yaml frontend/pubspec.lock ./
RUN flutter pub get

COPY frontend/ ./
RUN flutter build web --release --dart-define=API_BASE_URL=

FROM node:20-alpine AS runtime

WORKDIR /app

COPY backend ./backend
COPY --from=frontend_builder /app/frontend/build/web ./public

ENV NODE_ENV=production
ENV PORT=8080
ENV STATIC_DIR=/app/public
ENV DB_PATH=/app/backend/db.json

EXPOSE 8080

CMD ["node", "backend/server.js"]

FROM node:22-bookworm-slim AS frontend
WORKDIR /app
COPY src/ src/
COPY scripts/build.mjs scripts/build.mjs
RUN node scripts/build.mjs

FROM maven:3.9-eclipse-temurin-21 AS backend
WORKDIR /app
COPY backend/ backend/
COPY docs/openapi.yaml docs/openapi.yaml
COPY --from=frontend /app/dist/ dist/
RUN mvn -B -f backend/pom.xml -DskipTests clean package

FROM eclipse-temurin:21-jre-jammy
WORKDIR /app
RUN groupadd --system app && useradd --system --gid app --no-create-home app
COPY --from=backend /app/backend/target/ferro-e-navalha-backend-0.1.0-SNAPSHOT.jar app.jar
USER app
EXPOSE 10000
ENTRYPOINT ["sh", "-c", "exec java -XX:+UseSerialGC -XX:MaxRAMPercentage=50.0 -jar app.jar --server.port=${PORT:-10000}"]

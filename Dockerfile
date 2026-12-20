# Required arguments are supplied by mise run docker-build from mise.toml.
ARG NODE_IMAGE
ARG GO_IMAGE
FROM ${NODE_IMAGE} AS frontend
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --ignore-scripts
COPY tsconfig.json vite.config.ts playwright.config.ts tspconfig.yaml ./
COPY api ./api
COPY web ./web
COPY scripts/generate.sh ./scripts/generate.sh
RUN npm run generate && npm run build

FROM ${GO_IMAGE} AS backend
WORKDIR /app
COPY go.* ./
COPY cmd ./cmd
COPY internal ./internal
COPY --from=frontend /app/internal/webui/dist ./internal/webui/dist
RUN CGO_ENABLED=0 go build -trimpath -ldflags="-s -w" -o /registratura ./cmd/registratura

FROM scratch
COPY --from=backend /registratura /registratura
USER 65532:65532
EXPOSE 8080
ENTRYPOINT ["/registratura"]

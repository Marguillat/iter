FROM node:alpine AS build
WORKDIR /app
COPY ./package.json ./package-lock.json ./
RUN npm ci
COPY . .
# Les variables NEXT_PUBLIC_* sont figees dans le bundle client au build.
ARG NEXT_PUBLIC_OPEN_API_URL
ARG NEXT_PUBLIC_OPEN_FRONT_URL
ENV NEXT_PUBLIC_OPEN_API_URL=$NEXT_PUBLIC_OPEN_API_URL \
    NEXT_PUBLIC_OPEN_FRONT_URL=$NEXT_PUBLIC_OPEN_FRONT_URL \
    NEXT_TELEMETRY_DISABLED=1
RUN npm run build

FROM node:alpine
WORKDIR /app
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=3000 \
    HOSTNAME=0.0.0.0
COPY --from=build /app/.next/standalone ./
COPY --from=build /app/.next/static ./.next/static
COPY --from=build /app/public ./public
USER node
EXPOSE 3000
CMD ["node", "server.js"]

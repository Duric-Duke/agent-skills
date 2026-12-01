# Node app (website server or a Payload/Next.js CMS). Works on Fly.io, Render, Railway, Coolify, DigitalOcean.
FROM node:22-slim AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
# Remove this line for a plain Node server with no build step.
RUN npm run build

FROM node:22-slim
WORKDIR /app
ENV NODE_ENV=production
COPY --from=build /app ./
# Uploads live on a mounted volume, never in the image.
ENV MEDIA_DIR=/data/media
EXPOSE 3000
CMD ["npm", "run", "start"]

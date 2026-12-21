FROM node:22-alpine
WORKDIR /game
COPY public ./public
COPY server.js package.json ./
USER node
EXPOSE 8080
CMD ["node","server.js"]

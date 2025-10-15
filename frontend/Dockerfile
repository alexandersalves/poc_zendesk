FROM docker.artifactory.eu.scor.local/node:20-alpine

WORKDIR /app

COPY frontend/package.json .
RUN npm i

COPY frontend/. .

CMD ["npm", "run", "dev"]

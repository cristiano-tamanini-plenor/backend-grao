FROM node:22.3.0-alpine3.20

WORKDIR /server

RUN apk update && \
    apk add --no-cache wait4x postgresql-client

COPY package.* .

RUN npm install

COPY . .

RUN chmod +x ./infra/dev/entrypoint.sh

EXPOSE 6969

ENTRYPOINT ["sh", "./infra/dev/entrypoint.sh"]
FROM node:24-bookworm-slim

WORKDIR /app

RUN npm install -g --ignore-scripts @earendil-works/pi-coding-agent@1.8.0

CMD ["pi", "--version"]
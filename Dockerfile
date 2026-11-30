FROM node:26-alpine

WORKDIR /app

RUN npm install -g yarn

COPY package.json yarn.lock .
RUN yarn install --frozen-lockfile && yarn cache clean

COPY . .

EXPOSE 5173

CMD ["yarn", "dev", "--host"]

FROM node:21
WORKDIR /user/src/app
COPY package*.json ./
RUN npm ci
COPY . .
EXPOSE 80
CMD ["node", "entry/index.js"]

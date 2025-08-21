# Base image
FROM node:18
RUN apt-get update && apt-get install -y nano libnss3 libatk1.0-0 libatk-bridge2.0-0 libatspi2.0-0 libgtk-3-0 libxkbcommon0 libxcomposite1 libxdamage1 libxrandr2 libgbm1 libasound2 && apt-get clean && rm -rf /var/lib/apt/lists/*
WORKDIR /usr/src/app
COPY package*.json ./
COPY . .
RUN npm install
RUN npm run build
CMD [ "npm", "run", "start:prod" ]
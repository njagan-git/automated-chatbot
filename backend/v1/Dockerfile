FROM node:22.16.0-bookworm

WORKDIR /app
COPY package*.json ./
RUN npm install #it cannot install chromium browser , it only installs js code like .click,goto
RUN npx playwright install chromium --with-deps #bookworm doesnt have any graphics which are required for playwright 

COPY . .
CMD ["node", "server.js"]
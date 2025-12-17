# Usamos una versión ligera de Node (Alpine)
FROM node:18-alpine

# Directorio de trabajo dentro del contenedor
WORKDIR /app

# Copiamos primero los archivos de dependencias (para aprovechar el caché de Docker)
COPY package*.json ./

# Instalamos las dependencias
RUN npm install --production

# Copiamos el resto del código
COPY . .

# Exponemos el puerto que usa nuestra app
EXPOSE 3000

# Comando para iniciar la aplicación
CMD ["node", "server.js"]
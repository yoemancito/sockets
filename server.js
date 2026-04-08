const express = require('express');
const http = require('http');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static('public'));

const encuestaFlores = {
  opciones: { "Girasol": 0, "Lirio": 0, "Rosa": 0, "Orquídea": 0 }
};

let alturaArbol = 0; // Lógica del juego: Crecimiento

io.on('connection', (socket) => {
  console.log("Espíritu conectado:", socket.id);

  socket.emit('bosque:estado', encuestaFlores);
  io.emit('bosque:habitantes', io.engine.clientsCount);
  socket.emit('arbol:crecimiento', alturaArbol);

  // Votación de flores
  socket.on('flor:votar', (tipo) => {
    if (encuestaFlores.opciones[tipo] !== undefined) {
      encuestaFlores.opciones[tipo]++;
      io.emit('bosque:estado', encuestaFlores);
    }
  });

  // Chat: Mensajes de la Naturaleza
  socket.on('naturaleza:eco', (texto) => {
    io.emit('naturaleza:susurro', { 
        autor: `Semilla_${socket.id.substring(0,2)}`, 
        mensaje: texto.toLowerCase() 
    });
  });

  // Juego: Regar el árbol
  socket.on('arbol:regar', () => {
    alturaArbol += 5;
    if (alturaArbol > 300) alturaArbol = 0; // Reinicia al llegar al tope
    io.emit('arbol:crecimiento', alturaArbol);
  });

  socket.on('disconnect', () => {
    io.emit('bosque:habitantes', io.engine.clientsCount);
  });
});

server.listen(3002, () => console.log("Bosque listo en puerto 3002"));
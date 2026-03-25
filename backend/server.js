const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const mongoose = require('mongoose');

const app = express();
app.use(cors());
app.use(express.json());

const server = http.createServer(app);
const io = new Server(server, {
    cors: { origin: '*' },
});

// Verbindung zu MongoDB
mongoose.connect('mongodb://mongodb:27017/chatapp')
.then(() => console.log('MongoDB Connected'))
.catch(err => console.log(err));

// Nachricht-Schema für die DB
const MessageSchema = new mongoose.Schema({
    username: String,
    message: String,
    timestamp: { type: Date, default: Date.now }
});
const Message = mongoose.model('Message', MessageSchema);

// Aktive Benutzer speichern
const activeUsers = {}

io.on('connection', (socket) => {
    console.log('Benutzer verbunden:', socket.id)

    // Alte Nachrichten senden
    Message.find().sort({ timestamp: 1 }).limit(50)
        .then(messages => socket.emit('history', messages))

    socket.on('join', async (username) => {
        activeUsers[socket.id] = username
        io.emit('users', Object.values(activeUsers))
        const messages = await Message.find().sort({ timestamp: 1 }).limit(50)
        const formatted = messages.map(m => ({ username: m.username, text: m.message }))
        socket.emit('history', formatted)
    })

    socket.on('changeUsername', (newUsername) => {
        const oldUsername = activeUsers[socket.id]
        activeUsers[socket.id] = newUsername
        io.emit('users', Object.values(activeUsers))
        io.emit('message', {
            username: 'System',
            text: `${oldUsername} hat den Namen geändert zu ${newUsername}`,
        })
    })

    // Neue Nachricht empfangen und an alle senden
    socket.on('message', async (data) => {
        const msg = new Message({ username: data.username, message: data.text })
        await msg.save()
        io.emit('message', { username: data.username, text: data.text })
    })

    // Benutzer trennt sich
    socket.on('disconnect', () => {
        delete activeUsers[socket.id]
        io.emit('users', Object.values(activeUsers))
        console.log('Benutzer getrennt:', socket.id)
    })
})

server.listen(3000, () => console.log('Server started on port 3000'));

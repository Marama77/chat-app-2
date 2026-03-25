import React, { useState, useEffect } from 'react'
import io from 'socket.io-client'

const socket = io('/', { path: '/socket.io' })

function App() {
  const [username, setUsername] = useState('')
  const [tempUsername, setTempUsername] = useState('')
  const [message, setMessage] = useState('')
  const [messages, setMessages] = useState([])
  const [users, setUsers] = useState([])
  const [joined, setJoined] = useState(false)
  const [newUsername, setNewUsername] = useState('')
  const [showChangeUsername, setShowChangeUsername] = useState(false)

  useEffect(() => {
    socket.on('history', (msgs) => setMessages(msgs))

    socket.on('message', (msg) => {
      setMessages(prev => [...prev, msg])
    })

    socket.on('users', (userList) => setUsers(userList))

    return () => {
      socket.off('history')
      socket.off('message')
      socket.off('users')
    }
  }, [])

  const joinChat = () => {
    if (tempUsername.trim() === '') return
    setUsername(tempUsername)
    socket.emit('join', tempUsername)
    setJoined(true)
  }

  const sendMessage = () => {
    if (message.trim() === '') return
    socket.emit('message', { username, text: message })
    setMessage('')
  }

  const changeUsername = () => {
    if (newUsername.trim() === '') return
    socket.emit('changeUsername', newUsername)
    setUsername(newUsername)
    setUsername('')
    setShowChangeUsername(false)
  }

  // Benutzername-Eingabe
  if (!joined) {
    return (
        <div style={{ padding: '40px', maxWidth: '400px', margin: '0 auto' }}>
          <h2>Chat betreten</h2>
          <input
              type="text"
              placeholder="Dein Benutzername"
              value={tempUsername}
              onChange={e => setTempUsername(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && joinChat()}
              style={{ width: '100%', padding: '8px', marginBottom: '10px' }}
          />
          <button onClick={joinChat} style={{ padding: '8px 20px' }}>
            Beitreten
          </button>
        </div>
    )
  }

  // Chat-Fenster
  return (
      <div style={{ display: 'flex', height: '100vh', padding: '20px', gap: '20px' }}>
        {/* Nachrichten */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
          <h2>Chat</h2>
          <div style={{ marginBottom: '10px' }}>
            <span>Eingeloggt als: <strong>{username}</strong> </span>
            <button onClick={() => setShowChangeUsername(!showChangeUsername)} style={{ padding: '4px 10px' }}>
              Name ändern
            </button>
            {showChangeUsername && (
                <div style={{ marginTop: '8px', display: 'flex', gap: '8px' }}>
                  <input
                      type="text"
                      placeholder="Neuer Benutzername"
                      value={newUsername}
                      onChange={e => setNewUsername(e.target.value)}
                      onKeyDown={e => e.key === 'Enter' && changeUsername()}
                      style={{ padding: '6px' }}
                  />
                  <button onClick={changeUsername} style={{ padding: '6px 14px' }}>
                    Speichern
                  </button>
                </div>
            )}
          </div>
          <div style={{ flex: 1, overflowY: 'auto', border: '1px solid #ccc', padding: '10px', marginBottom: '10px' }}>
            {messages.map((msg, i) => (
                <div key={i} style={{ marginBottom: '8px' }}>
                  <strong>{msg.username}:</strong> {msg.text}
                </div>
            ))}
          </div>
          <div style={{ display: 'flex', gap: '10px' }}>
            <input
                type="text"
                placeholder="Nachricht schreiben..."
                value={message}
                onChange={e => setMessage(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && sendMessage()}
                style={{ flex: 1, padding: '8px' }}
            />
            <button onClick={sendMessage} style={{ padding: '8px 20px' }}>
              Senden
            </button>
          </div>
        </div>

        {/* Aktive Benutzer */}
        <div style={{ width: '200px' }}>
          <h3>Aktive Benutzer</h3>
          {users.map((u, i) => (
              <div key={i} style={{ padding: '4px 0' }}>● {u}</div>
          ))}
        </div>
      </div>
  )
}

export default App
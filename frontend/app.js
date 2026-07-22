const SERVER_URL = 'http://localhost:5000';
let socket = null;
let username = '';
let room = '';
let typingTimeout = null;

const joinScreen = document.getElementById('joinScreen');
const chatScreen = document.getElementById('chatScreen');
const joinForm = document.getElementById('joinForm');
const messageForm = document.getElementById('messageForm');
const messagesEl = document.getElementById('messages');
const messageInput = document.getElementById('messageInput');
const roomTitle = document.getElementById('roomTitle');
const onlineCount = document.getElementById('onlineCount');
const typingIndicator = document.getElementById('typingIndicator');
const leaveBtn = document.getElementById('leaveBtn');

joinForm.addEventListener('submit', (e) => {
  e.preventDefault();
  username = document.getElementById('usernameInput').value.trim();
  room = document.getElementById('roomInput').value.trim();
  if (!username || !room) return;

  connectToChat();
});

function connectToChat() {
  socket = io(SERVER_URL);

  socket.on('connect', () => {
    socket.emit('join_room', { room, username });
  });

  socket.on('message_history', (history) => {
    messagesEl.innerHTML = '';
    history.forEach(renderMessage);
    scrollToBottom();
  });

  socket.on('receive_message', (msg) => {
    renderMessage(msg);
    scrollToBottom();
  });

  socket.on('system_message', (text) => {
    const el = document.createElement('div');
    el.className = 'system-msg';
    el.textContent = text;
    messagesEl.appendChild(el);
    scrollToBottom();
  });

  socket.on('online_users', (users) => {
    onlineCount.textContent = `${users.length} online`;
  });

  socket.on('user_typing', (name) => {
    typingIndicator.textContent = `${name} is typing...`;
    typingIndicator.classList.remove('hidden');
  });

  socket.on('user_stop_typing', () => {
    typingIndicator.classList.add('hidden');
  });

  roomTitle.textContent = `#${room}`;
  joinScreen.classList.add('hidden');
  chatScreen.classList.remove('hidden');
}

function renderMessage(msg) {
  const el = document.createElement('div');
  const isMe = msg.user === username;
  el.className = 'msg' + (isMe ? ' me' : '');

  const time = new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  el.innerHTML = `
    ${!isMe ? `<div class="msg-user">${escapeHtml(msg.user)}</div>` : ''}
    <div class="msg-text">${escapeHtml(msg.text)}</div>
    <div class="msg-time">${time}</div>
  `;
  messagesEl.appendChild(el);
}

messageForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const text = messageInput.value.trim();
  if (!text) return;

  socket.emit('send_message', { room, user: username, text });
  socket.emit('stop_typing', { room });
  messageInput.value = '';
});

messageInput.addEventListener('input', () => {
  socket.emit('typing', { room, username });
  clearTimeout(typingTimeout);
  typingTimeout = setTimeout(() => {
    socket.emit('stop_typing', { room });
  }, 1000);
});

leaveBtn.addEventListener('click', () => {
  if (socket) socket.disconnect();
  chatScreen.classList.add('hidden');
  joinScreen.classList.remove('hidden');
  messagesEl.innerHTML = '';
});

function scrollToBottom() {
  messagesEl.scrollTop = messagesEl.scrollHeight;
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

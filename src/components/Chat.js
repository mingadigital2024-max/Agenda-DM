import { state } from '../state';
import { showToast } from '../main';

export function renderChat(container) {
  const { chat: chatData, connections } = state.data;
  const { userName, activeRoom, messages } = chatData;

  // Global variables for P2P connection
  let peer = window._activePeer || null;
  let activeConnections = window._activeConnections || [];

  const updatePeerStatus = (status, color) => {
    const statusEl = document.getElementById('peer-status');
    if (statusEl) {
      statusEl.textContent = status;
      statusEl.style.color = color;
    }
  };

  const initPeer = (name, room) => {
    if (peer) {
      peer.destroy();
      activeConnections = [];
    }

    const peerId = `md_chat_${room}_${name.replace(/\s+/g, '_').toLowerCase()}_${Math.floor(Math.random()*1000)}`;
    peer = new Peer(peerId);
    window._activePeer = peer;
    window._activeConnections = activeConnections;

    peer.on('open', (id) => {
      console.log('Mi ID de Chat:', id);
      updatePeerStatus('En línea: ' + room, '#22c55e');
      showToast('Conectado a la red de ' + room, 'success');
      
      // Intentar descubrir otros en la misma sala (Simulado)
      // NOTA: PeerJS no tiene descubrimiento nativo en la sala. 
      // Por ahora, el usuario debe compartir su ID o usamos un prefijo conocido.
      // Implementación simplificada: Notificamos que estamos listos para recibir.
    });

    peer.on('connection', (conn) => {
      conn.on('data', (data) => {
        if (data.type === 'message') {
          state.addChatMessage({ text: data.text, author: data.author, type: 'received' });
          renderChat(container);
        }
      });
      activeConnections.push(conn);
    });

    peer.on('error', (err) => {
      console.error(err);
      updatePeerStatus('Error de conexión', '#ef4444');
    });
  };

  // UI Templates
  const renderSetup = () => `
    <div style="max-width: 450px; margin: 4rem auto; text-align: center;" class="glass p-2">
      <div style="background: var(--accent-light); color: var(--accent-color); width: 80px; height: 80px; border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 2rem;">
        <i data-lucide="wifi" size="40"></i>
      </div>
      <h2 style="font-size: 1.8rem; margin-bottom: 0.5rem; font-weight: 800;">Chat Grupal WiFi</h2>
      <p style="color: var(--text-secondary); margin-bottom: 2.5rem;">Conéctate con tu equipo en tiempo real usando tecnología descentralizada.</p>
      
      <div style="text-align: left; display: flex; flex-direction: column; gap: 1.5rem;">
        <div class="form-group">
          <label class="form-label">Tu Nombre / Alias</label>
          <input type="text" id="setup-name" class="form-input" placeholder="Ej: Juan Diseñador" value="${state.data.user.name}">
        </div>
        <div class="form-group">
          <label class="form-label">ID de Sala (Ej: "OficinaMain")</label>
          <input type="text" id="setup-room" class="form-input" placeholder="Sala compartida con tu equipo">
          <p style="font-size: 0.75rem; color: var(--text-secondary); margin-top: 0.5rem;">Comparte este ID con las personas que desees hablar.</p>
        </div>
        <button id="start-chat-btn" class="btn btn-primary" style="width: 100%; justify-content: center; padding: 1.25rem; font-size: 1.1rem; margin-top: 1rem;">
          <i data-lucide="zap"></i> Entrar al Chat Grupal
        </button>
      </div>
    </div>
  `;

  const renderActiveChat = () => `
    <div style="display: grid; grid-template-columns: 320px 1fr; height: calc(100vh - 120px); gap: 1.5rem;">
      <!-- Sidebar de Conexiones -->
      <div class="glass" style="padding: 1.5rem; display: flex; flex-direction: column;">
        <div style="margin-bottom: 2rem;">
          <div style="display: flex; justify-content: space-between; align-items: start; margin-bottom: 1.5rem;">
            <div>
              <h2 style="font-size: 1.2rem; font-weight: 800;">Red de Equipo</h2>
              <p id="peer-status" style="font-size: 0.75rem; color: #666;">Inicializando...</p>
            </div>
            <button id="leave-chat" title="Salir de la sala" style="background: var(--bg-secondary); border: none; border-radius: 8px; padding: 5px; cursor: pointer; color: #ef4444;">
              <i data-lucide="log-out" size="18"></i>
            </button>
          </div>
          
          <div class="glass" style="padding: 0.75rem; background: var(--accent-soft); border-color: var(--accent-color); margin-bottom: 1rem;">
            <p style="font-size: 0.75rem; color: var(--accent-color); font-weight: 700; margin-bottom: 0.2rem;">SALA ACTUAL</p>
            <p style="font-weight: 700;">${activeRoom}</p>
          </div>

          <div style="display: flex; flex-direction: column; gap: 0.75rem; margin-top: 1rem;">
            <p style="font-size: 0.8rem; font-weight: 600; color: var(--text-secondary); display: flex; align-items: center; gap: 0.5rem;">
              <i data-lucide="link-2" size="14"></i> Conexión Directa (WiFi)
            </p>
            <input type="text" id="target-peer-id" placeholder="ID de compañero..." class="form-input" style="font-size: 0.85rem;">
            <button id="connect-peer-btn" class="btn btn-secondary" style="width: 100%; justify-content: center; font-size: 0.8rem;">
              <i data-lucide="user-plus"></i> Conectar con Compañero
            </button>
          </div>
        </div>

        <div style="flex: 1; overflow-y: auto; display: flex; flex-direction: column; gap: 0.75rem;">
          <h3 style="font-size: 0.85rem; text-transform: uppercase; letter-spacing: 1px; color: var(--text-secondary); opacity: 0.7; margin-bottom: 0.5rem;">Herramientas Externas</h3>
          <button id="create-wa-group" class="btn btn-secondary" style="width: 100%; font-size: 0.85rem; color: #22c55e; border: 1px solid #22c55e; background: rgba(34, 197, 94, 0.05);">
            <i data-lucide="users"></i> Crear Grupo WhatsApp
          </button>
          <button id="clear-chat-btn" class="btn btn-secondary" style="width: 100%; font-size: 0.85rem; color: #666; border: none;">
            <i data-lucide="trash-2"></i> Limpiar Historial
          </button>
        </div>
      </div>

      <!-- Área de Mensajes -->
      <div class="glass" style="display: flex; flex-direction: column; overflow: hidden; background: var(--bg-primary);">
        <div style="padding: 1rem 1.5rem; border-bottom: 1px solid var(--border-color); background: var(--bg-secondary); display: flex; justify-content: space-between; align-items: center;">
          <div style="display: flex; align-items: center; gap: 1rem;">
            <div style="width: 45px; height: 45px; border-radius: 50%; background: var(--accent-light); color: var(--accent-color); display: flex; align-items: center; justify-content: center; font-weight: 800;">
              <i data-lucide="message-square"></i>
            </div>
            <div>
              <p style="font-weight: 700;">Mensajes de Grupo</p>
              <p style="font-size: 0.75rem; color: var(--text-secondary);">Comunicación P2P Cifrada</p>
            </div>
          </div>
        </div>

        <div id="chat-messages" style="flex: 1; padding: 2rem; overflow-y: auto; display: flex; flex-direction: column; gap: 1.25rem;">
          ${messages.map(m => {
            const isFile = m.fileData;
            return `
              <div style="align-self: ${m.type === 'sent' ? 'flex-end' : 'flex-start'}; max-width: 75%;">
                <p style="font-size: 0.7rem; color: var(--text-secondary); margin-bottom: 0.4rem; padding-left: 0.5rem; ${m.type === 'sent' ? 'text-align: right;' : ''}">
                  <strong>${m.type === 'sent' ? 'Tú' : m.author}</strong> • ${m.timestamp}
                </p>
                <div style="background: ${m.type === 'sent' ? 'var(--accent-color)' : 'var(--bg-secondary)'}; 
                            color: ${m.type === 'sent' ? 'white' : 'var(--text-primary)'}; 
                            padding: 0.85rem 1.25rem; 
                            border-radius: ${m.type === 'sent' ? '20px 20px 0 20px' : '0 20px 20px 20px'}; 
                            font-size: 0.95rem; line-height: 1.5;
                            position: relative;
                            group">
                  ${isFile ? `
                    <div style="display: flex; flex-direction: column; gap: 0.5rem;">
                      <div style="display: flex; align-items: center; gap: 0.75rem;">
                        <i data-lucide="file-text" size="20"></i>
                        <span style="font-weight: 600; font-size: 0.85rem; word-break: break-all;">${m.fileName}</span>
                      </div>
                      ${m.fileType?.startsWith('image/') ? `<img src="${m.fileObjectUrl || '#'}" style="max-width: 100%; border-radius: 8px; margin-top: 0.5rem;">` : ''}
                      <div style="display: flex; gap: 0.5rem; margin-top: 0.5rem;">
                        <a href="${m.fileObjectUrl || '#'}" download="${m.fileName}" class="btn" style="flex: 1; background: rgba(255,255,255,0.2); color: inherit; font-size: 0.75rem; padding: 0.5rem; justify-content: center; border: 1px solid rgba(255,255,255,0.3);">
                          <i data-lucide="download" size="14"></i> Descargar
                        </a>
                        <button class="btn share-wa-bubble" data-msg="${m.fileName}" data-is-file="true" style="background: #25d366; color: white; border: none; padding: 0.5rem; border-radius: 8px; cursor: pointer;">
                          <i data-lucide="message-circle" size="14"></i>
                        </button>
                      </div>
                    </div>
                  ` : `
                    ${m.text}
                    <button class="share-wa-bubble" data-msg="${m.text}" style="position: absolute; ${m.type === 'sent' ? 'left: -35px' : 'right: -35px'}; bottom: 5px; background: transparent; border: none; color: #25d366; cursor: pointer; opacity: 0.6; transition: opacity 0.2s;">
                      <i data-lucide="message-circle" size="16"></i>
                    </button>
                  `}
                </div>
              </div>
            `;
          }).join('')}
          ${messages.length === 0 ? '<div style="text-align: center; color: var(--text-secondary); margin-top: 4rem;"><i data-lucide="message-circle" size="48" style="opacity:0.2; margin-bottom:1rem;"></i><p>No hay mensajes en esta sala todavia.</p></div>' : ''}
        </div>

        <div style="padding: 1.5rem; background: var(--bg-secondary); border-top: 1px solid var(--border-color);">
          <div style="display: flex; gap: 1rem; align-items: center;">
            <input type="file" id="file-input" style="display: none;">
            <button id="attach-btn" class="btn btn-secondary" style="padding: 0.8rem; border-radius: 12px; border: none; background: var(--bg-primary);">
              <i data-lucide="paperclip"></i>
            </button>
            <input id="chat-input" type="text" placeholder="Escribe un mensaje para ${activeRoom}..." class="form-input" style="flex: 1; background: var(--bg-primary);">
            <button id="send-btn" class="btn btn-primary" style="padding: 0.8rem 1.2rem; border-radius: 12px;">
              <i data-lucide="send"></i>
            </button>
          </div>
        </div>
      </div>
    </div>
  `;

  // Main Render Logic
  if (!activeRoom) {
    container.innerHTML = renderSetup();
    
    container.querySelector('#start-chat-btn').onclick = () => {
      const name = document.getElementById('setup-name').value.trim();
      const room = document.getElementById('setup-room').value.trim();
      
      if (!name || !room) {
        showToast('Nombre y Sala son obligatorios', 'error');
        return;
      }

      state.updateChatConfig({ userName: name, activeRoom: room });
      initPeer(name, room);
      renderChat(container);
    };
  } else {
    container.innerHTML = renderActiveChat();
    
    // Peer Initialization if not already running
    if (!peer) {
      initPeer(userName, activeRoom);
    } else {
      updatePeerStatus('En línea: ' + activeRoom, '#22c55e');
    }

    const input = container.querySelector('#chat-input');
    const fileInput = container.querySelector('#file-input');
    const sendBtn = container.querySelector('#send-btn');
    const attachBtn = container.querySelector('#attach-btn');
    const messagesArea = container.querySelector('#chat-messages');

    // Peer Message Handlers
    const handlePeerData = (data) => {
      if (data.type === 'message') {
        state.addChatMessage({ text: data.text, author: data.author, type: 'received' });
      } else if (data.type === 'file') {
        const blob = new Blob([data.file], { type: data.fileType });
        const objectUrl = URL.createObjectURL(blob);
        state.addChatMessage({ 
          text: `[Archivo: ${data.fileName}]`, 
          author: data.author, 
          type: 'received',
          fileData: true,
          fileName: data.fileName,
          fileType: data.fileType,
          fileObjectUrl: objectUrl
        });
      }
      renderChat(container);
    };

    // Correctly re-attach listener if peer is already open
    if (peer) {
      peer.on('connection', (conn) => {
        conn.on('data', handlePeerData);
        if (!activeConnections.includes(conn)) activeConnections.push(conn);
      });
    }

    const sendMessage = () => {
      const text = input.value.trim();
      if (!text) return;
      
      state.addChatMessage({ text, author: userName, type: 'sent' });
      activeConnections.forEach(conn => {
        if (conn.open) conn.send({ type: 'message', text, author: userName });
      });

      input.value = '';
      renderChat(container);
      messagesArea.scrollTop = messagesArea.scrollHeight;
    };

    const sendFile = (file) => {
      const objectUrl = URL.createObjectURL(file);
      state.addChatMessage({ 
        text: `[Enviando archivo: ${file.name}]`, 
        author: userName, 
        type: 'sent',
        fileData: true,
        fileName: file.name,
        fileType: file.type,
        fileObjectUrl: objectUrl
      });
      
      activeConnections.forEach(conn => {
        if (conn.open) {
          conn.send({ 
            type: 'file', 
            file: file, 
            fileName: file.name, 
            fileType: file.type, 
            author: userName 
          });
        }
      });
      
      renderChat(container);
      messagesArea.scrollTop = messagesArea.scrollHeight;
    };

    attachBtn.onclick = () => fileInput.click();
    fileInput.onchange = (e) => {
      const file = e.target.files[0];
      if (file) {
        if (file.size > 10 * 1024 * 1024) { // 10MB limit for demo
          showToast('El archivo es demasiado grande (máximo 10MB)', 'error');
          return;
        }
        sendFile(file);
        fileInput.value = '';
      }
    };

    container.querySelector('#leave-chat').onclick = () => {
      state.updateChatConfig({ activeRoom: '' });
      if (peer) peer.destroy();
      window._activePeer = null;
      renderChat(container);
    };

    container.querySelector('#connect-peer-btn').onclick = () => {
      const targetId = document.getElementById('target-peer-id').value.trim();
      if (!targetId) return;

      const conn = peer.connect(targetId);
      conn.on('open', () => {
        activeConnections.push(conn);
        showToast('Conectado con compañero exitosamente');
        document.getElementById('target-peer-id').value = '';
      });
      conn.on('data', (data) => {
        if (data.type === 'message') {
          state.addChatMessage({ text: data.text, author: data.author, type: 'received' });
          renderChat(container);
        }
      });
    };

    container.querySelector('#clear-chat-btn').onclick = () => {
      state.clearChat();
      renderChat(container);
    };

    container.querySelectorAll('.share-wa-bubble').forEach(btn => {
      btn.onclick = (e) => {
        const msg = e.currentTarget.getAttribute('data-msg');
        const isFile = e.currentTarget.getAttribute('data-is-file') === 'true';
        const text = encodeURIComponent(isFile 
          ? `Hola, te comparto este archivo desde mi Agenda Digital: *${msg}*. Ya lo tengo descargado para enviártelo.` 
          : `Mensaje desde mi Agenda Digital: "${msg}"`);
        window.open(`https://wa.me/?text=${text}`, '_blank');
      };
    });

    container.querySelector('#create-wa-group').onclick = () => {
      const text = encodeURIComponent(`Hola equipo, les invito a unirse al grupo de trabajo: *${activeRoom}* para coordinar el proyecto en MingaDigital.`);
      window.open(`https://wa.me/?text=${text}`, '_blank');
    };
  }

  if (window.lucide) window.lucide.createIcons();
}

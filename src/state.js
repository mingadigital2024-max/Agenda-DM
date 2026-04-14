/**
 * Digital Agenda State Management
 * Handles data persistence and global state.
 */

const MASTER_KEY = 'agenda_digital_master';
const SESSION_KEY = 'agenda_digital_session';
const DATA_PREFIX = 'agenda_data_';

// Helper to get formatted date string (YYYY-MM-DD)
const getTodayStr = (offset = 0) => {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return d.toISOString().split('T')[0];
};

const defaultState = {
  user: {
    name: '',
    email: '',
    role: 'Personal',
    avatar: '?',
  },
  boards: [],
  events: [],
  connections: { whatsapp: false, email: true },
  settings: { offlineMode: true, notifications: false },
  chat: { userName: '', activeRoom: '', messages: [] },
  contacts: [],
  notes: []
};

class StateManager {
  constructor() {
    this.currentUser = localStorage.getItem(SESSION_KEY);
    this.data = this.load();
    this.listeners = [];
  }

  load() {
    if (!this.currentUser) return { ...defaultState };
    const saved = localStorage.getItem(DATA_PREFIX + this.currentUser);
    return saved ? JSON.parse(saved) : { ...defaultState, user: { ...defaultState.user, name: this.currentUser, avatar: this.currentUser[0].toUpperCase() } };
  }

  save() {
    if (!this.currentUser) return;
    localStorage.setItem(DATA_PREFIX + this.currentUser, JSON.stringify(this.data));
    this.notify();
  }

  // --- Auth Methods ---

  getUsers() {
    const users = localStorage.getItem(MASTER_KEY);
    return users ? JSON.parse(users) : [];
  }

  register(username, password) {
    const users = this.getUsers();
    if (users.find(u => u.username === username)) throw new Error('El usuario ya existe');
    
    users.push({ username, password: btoa(password) }); // Obfuscation
    localStorage.setItem(MASTER_KEY, JSON.stringify(users));
    return this.login(username, password);
  }

  login(username, password) {
    const users = this.getUsers();
    const user = users.find(u => u.username === username && atob(u.password) === password);
    
    if (!user) throw new Error('Credenciales inválidas');
    
    this.currentUser = username;
    localStorage.setItem(SESSION_KEY, username);
    this.data = this.load();
    this.notify();
    return true;
  }

  logout() {
    this.currentUser = null;
    localStorage.removeItem(SESSION_KEY);
    window.location.reload();
  }

  isAuthenticated() {
    return !!this.currentUser;
  }

  // --- Data Methods ---

  addChatMessage(msg) {
    if (!this.data.chat.messages) this.data.chat.messages = [];
    this.data.chat.messages.push({
      id: Date.now(),
      ...msg,
      timestamp: new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })
    });
    // Keep only last 50 messages
    if (this.data.chat.messages.length > 50) this.data.chat.messages.shift();
    this.save();
  }

  clearChat() {
    this.data.chat.messages = [];
    this.save();
  }

  updateChatConfig(updates) {
    this.data.chat = { ...this.data.chat, ...updates };
    this.save();
  }

  updateUser(userData) {
    this.data.user = { ...this.data.user, ...userData };
    this.save();
  }

  addBoard(board) {
    const newBoard = { id: Date.now(), ...board };
    this.data.boards.push(newBoard);
    this.save();
  }

  updateBoard(id, boardData) {
    const index = this.data.boards.findIndex(b => b.id === Number(id));
    if (index !== -1) {
      this.data.boards[index] = { ...this.data.boards[index], ...boardData };
      this.save();
    }
  }

  deleteBoard(id) {
    this.data.boards = this.data.boards.filter(b => b.id !== Number(id));
    this.save();
  }

  addEvent(event) {
    const newEvent = { id: Date.now(), ...event };
    this.data.events.push(newEvent);
    this.save();
  }

  updateEvent(id, eventData) {
    const index = this.data.events.findIndex(e => e.id === Number(id));
    if (index !== -1) {
      this.data.events[index] = { ...this.data.events[index], ...eventData };
      this.save();
    }
  }

  // --- Contacts Methods ---

  addContact(contact) {
    if (!this.data.contacts) this.data.contacts = [];
    const newContact = { id: Date.now(), ...contact };
    this.data.contacts.push(newContact);
    this.save();
  }

  updateContact(id, contactData) {
    if (!this.data.contacts) return;
    const index = this.data.contacts.findIndex(c => c.id === Number(id));
    if (index !== -1) {
      this.data.contacts[index] = { ...this.data.contacts[index], ...contactData };
      this.save();
    }
  }

  deleteContact(id) {
    if (!this.data.contacts) return;
    this.data.contacts = this.data.contacts.filter(c => c.id !== Number(id));
    this.save();
  }

  // --- Notes Methods ---

  addNote(note) {
    if (!this.data.notes) this.data.notes = [];
    const newNote = { 
      id: Date.now(), 
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      ...note 
    };
    this.data.notes.push(newNote);
    this.save();
  }

  updateNote(id, noteData) {
    if (!this.data.notes) return;
    const index = this.data.notes.findIndex(n => n.id === Number(id));
    if (index !== -1) {
      this.data.notes[index] = { 
        ...this.data.notes[index], 
        ...noteData,
        updatedAt: new Date().toISOString()
      };
      this.save();
    }
  }

  deleteNote(id) {
    if (!this.data.notes) return;
    this.data.notes = this.data.notes.filter(n => n.id !== Number(id));
    this.save();
  }

  deleteEvent(id) {
    this.data.events = this.data.events.filter(e => e.id !== Number(id));
    this.save();
  }

  updateConnections(updates) {
    this.data.connections = { ...this.data.connections, ...updates };
    this.save();
  }

  updateSettings(updates) {
    this.data.settings = { ...this.data.settings, ...updates };
    this.save();
  }

  exportState() {
    const stringData = JSON.stringify(this.data);
    const encoded = btoa(unescape(encodeURIComponent(stringData)));
    const payload = `AGENDA_MD_BACKUP_V1\n${encoded}`;
    
    const blob = new Blob([payload], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    const cleanName = (this.currentUser || 'Local').replace(/[^a-zA-Z0-9]/g, '_');
    link.download = `Copia_Seguridad_${cleanName}_${new Date().toISOString().split('T')[0]}.agendamd`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  async importState(file) {
    try {
      const text = await file.text();
      let stringData = '';
      
      const parts = text.split('\n');
      if (parts[0].trim() === 'AGENDA_MD_BACKUP_V1') {
        stringData = decodeURIComponent(escape(atob(parts[1].trim())));
      } else {
        stringData = text; // fallback to plain json
      }
      
      const importedData = JSON.parse(stringData);
      
      if (!importedData.user || !importedData.events) {
        throw new Error('Formato de archivo inválido');
      }

      this.data = importedData;
      this.save();
      window.location.reload(); 
    } catch (err) {
      console.error(err);
      throw err;
    }
  }

  subscribe(callback) {
    this.listeners.push(callback);
  }

  notify() {
    this.listeners.forEach(cb => cb(this.data));
  }
}

export const state = new StateManager();

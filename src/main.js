import './style.css';
import { state } from './state';
import { renderDashboard } from './components/Dashboard';
import { renderCalendar } from './components/Calendar';
import { renderChat } from './components/Chat';
import { renderStats } from './components/Stats';
import { renderSettings } from './components/Settings';
import { renderAuth } from './components/Auth';
import { renderTranscription } from './components/Transcription';
import { renderContacts } from './components/Contacts';
import { renderNotes } from './components/Notes';

const mainContent = document.getElementById('main-content');
const themeToggle = document.getElementById('theme-toggle');
const themeIcon = document.getElementById('theme-icon');
const navLinks = document.querySelectorAll('.nav-link');
const userProfileSidebar = document.querySelector('.user-profile');
const sidebar = document.querySelector('.sidebar');

const logoutBtn = document.getElementById('logout-btn');

// --- Global UI Systems ---

// Modal System
export function showModal(title, contentHtml, onConfirm) {
  let overlay = document.querySelector('.modal-overlay');
  if (!overlay) {
    overlay = document.createElement('div');
    overlay.className = 'modal-overlay';
    document.body.appendChild(overlay);
  }

  overlay.innerHTML = `
    <div class="modal-content glass">
      <h2 style="margin-bottom: 1.5rem;">${title}</h2>
      <div id="modal-body">${contentHtml}</div>
      <div style="display: flex; justify-content: flex-end; gap: 1rem; margin-top: 2rem;">
        <button class="btn btn-secondary" id="modal-cancel">Cancelar</button>
        <button class="btn btn-primary" id="modal-confirm">Confirmar</button>
      </div>
    </div>
  `;

  overlay.classList.add('active');

  const close = () => overlay.classList.remove('active');
  overlay.querySelector('#modal-cancel').onclick = close;
  overlay.querySelector('#modal-confirm').onclick = () => {
    if (onConfirm()) close();
  };
}

// Toast System
export function showToast(message, type = 'success') {
  let container = document.querySelector('.toast-container');
  if (!container) {
    container = document.createElement('div');
    container.className = 'toast-container';
    document.body.appendChild(container);
  }

  const toast = document.createElement('div');
  toast.className = 'toast glass';
  toast.innerHTML = `
    <i data-lucide="${type === 'success' ? 'check-circle' : 'alert-circle'}" style="color: ${type === 'success' ? '#10b981' : '#ef4444'}"></i>
    <span>${message}</span>
  `;
  
  container.appendChild(toast);
  setTimeout(() => toast.classList.add('active'), 10);
  
  if (window.lucide) window.lucide.createIcons();

  setTimeout(() => {
    toast.classList.remove('active');
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

// --- Navigation & Routing ---

const routes = {
  '#dashboard': renderDashboard,
  '#calendar': renderCalendar,
  '#notes': renderNotes,
  '#chat': renderChat,
  '#transcription': renderTranscription,
  '#contacts': renderContacts,
  '#stats': renderStats,
  '#settings': renderSettings,
};

function updateSidebarProfile() {
  if (!state.isAuthenticated()) return;
  const { user } = state.data;
  userProfileSidebar.innerHTML = `
    <div style="width: 40px; height: 40px; border-radius: 50%; background: var(--accent-color); color: white; display: flex; align-items: center; justify-content: center; font-weight: bold; overflow: hidden; flex-shrink: 0;">
      ${user.avatar?.startsWith('data:image') || user.avatar?.startsWith('http') 
        ? `<img src="${user.avatar}" alt="Avatar" style="width:100%; height:100%; object-fit:cover;">` 
        : (user.avatar || '?')}
    </div>
    <div class="user-info" style="flex: 1;">
      <p style="font-size: 0.9rem; font-weight: 600;">${user.name || state.currentUser}</p>
      <p style="font-size: 0.75rem; color: var(--text-secondary);">${user.role}</p>
    </div>
    <button id="logout-btn" title="Cerrar Sesión" style="background: none; border: none; color: var(--text-secondary); cursor: pointer; padding: 8px; border-radius: 6px; display: flex; align-items: center; justify-content: center;">
      🚪 Salir
    </button>
  `;

  // Direct binding immediately after render — most reliable approach
  const logoutBtn = userProfileSidebar.querySelector('#logout-btn');
  if (logoutBtn) {
    logoutBtn.onclick = () => {
      if (confirm('\u00bfCerrar sesi\u00f3n de tu agenda segura?')) {
        state.logout();
      }
    };
  }
}

function navigate() {
  if (!state.isAuthenticated()) {
    sidebar.style.display = 'none';
    mainContent.style.marginLeft = '0';
    mainContent.style.padding = '0';
    renderAuth(mainContent);
    return;
  }

  sidebar.style.display = 'flex';
  mainContent.style.marginLeft = 'var(--sidebar-width)';
  mainContent.style.padding = '2.5rem';
  
  const hash = window.location.hash || '#dashboard';
  const renderFunc = routes[hash] || renderDashboard;
  
  navLinks.forEach(link => {
    link.classList.toggle('active', link.getAttribute('href') === hash);
  });

  mainContent.innerHTML = '';
  renderFunc(mainContent);
  updateSidebarProfile();
  
  if (window.lucide) window.lucide.createIcons();
}

// --- Theme Management ---

function toggleTheme() {
  const currentTheme = document.documentElement.getAttribute('data-theme');
  const newTheme = currentTheme === 'light' ? 'dark' : 'light';
  document.documentElement.setAttribute('data-theme', newTheme);
  localStorage.setItem('theme', newTheme);
  updateThemeIcon(newTheme);
}

function updateThemeIcon(theme) {
  const isDark = theme === 'dark';
  themeIcon.setAttribute('data-lucide', isDark ? 'moon' : 'sun');
  themeToggle.querySelector('span').textContent = isDark ? 'Modo Claro' : 'Modo Nocturno';
  if (window.lucide) window.lucide.createIcons();
}

// --- Proactive Reminder System ---

const notifiedEvents = new Set();

function checkReminders() {
  const now = new Date();
  // Using local date string instead of UTC to match event storage
  const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  const currentTime = now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });

  state.data.events.forEach(ev => {
    // If event is today and matches current time (trimming to avoid space issues)
    const eventTime = ev.time.trim().toUpperCase();
    const nowTime = currentTime.trim().toUpperCase();

    if (ev.date === todayStr && eventTime === nowTime) {
      const reminderId = `${ev.id}-${nowTime}`;
      if (!notifiedEvents.has(reminderId)) {
        showToast(`Recordatorio: ${ev.title}`, 'info');
        notifiedEvents.add(reminderId);
        
        // Optional: Play a subtle sound or open a more prominent alert
        if (state.data.settings.notifications) {
          // Play notification sound logic could go here
        }
      }
    }
  });

  // Cleanup old notations every hour to save memory
  if (now.getMinutes() === 0 && now.getSeconds() < 30) {
    notifiedEvents.clear();
  }
}

// Start the reminder engine
setInterval(checkReminders, 30000); // Check every 30 seconds

// --- Initialization ---

window.addEventListener('hashchange', navigate);
themeToggle.addEventListener('click', toggleTheme);

// Subscribe to state changes
state.subscribe(() => {
  updateSidebarProfile();
});

// Load saved theme
const savedTheme = localStorage.getItem('theme') || 'light';
document.documentElement.setAttribute('data-theme', savedTheme);
updateThemeIcon(savedTheme);

// Initial Render
try {
  updateSidebarProfile();
} catch (e) {}
navigate();

console.log('Interactivity & Reminder Engine Loaded');

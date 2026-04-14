import { state } from '../state';
import { showToast } from '../main';

export function renderSettings(container) {
  const { user, settings } = state.data;
  let pendingAvatar = user.avatar || '?'; // Tracks unsaved avatar choice

  const avatarDisplay = pendingAvatar?.startsWith('data:image') || pendingAvatar?.startsWith('http')
    ? `<img src="${pendingAvatar}" style="width:100%; height:100%; object-fit:cover;">`
    : pendingAvatar;

  const html = `
    <header class="section-header" style="margin-bottom: 2rem;">
      <h1 class="section-title"><i data-lucide="settings"></i> Ajustes del Sistema</h1>
      <p style="color: var(--text-secondary);">Personaliza tu experiencia de trabajo.</p>
    </header>

    <div style="max-width: 800px; display: flex; flex-direction: column; gap: 2rem;">
      
      <!-- Profile Section -->
      <div class="glass" style="padding: 2rem;">
        <h3 style="margin-bottom: 1.5rem; font-size: 1.1rem;">Perfil de Usuario</h3>
        
        <div style="display: flex; gap: 2rem; flex-wrap: wrap;">
          
          <!-- Avatar Picker -->
          <div style="display:flex; flex-direction:column; align-items:center; gap:1rem;">
            <div id="avatar-preview-container" style="width: 110px; height: 110px; border-radius: 50%; background: var(--accent-color); color: white; display: flex; align-items: center; justify-content: center; font-size: 2.5rem; font-weight: 800; border: 4px solid var(--accent-soft); overflow: hidden; flex-shrink:0;">
              ${avatarDisplay}
            </div>
            
            <input type="file" id="custom-avatar-input" accept="image/*" style="display:none;">
            <div style="display: flex; gap: 0.5rem; width: 100%;">
              <button id="upload-avatar-btn" class="btn btn-secondary" style="font-size:0.75rem; padding:0.4rem; border-radius:20px; flex: 1; justify-content: center;">
                <i data-lucide="upload" style="width:14px; height:14px;"></i> Subir
              </button>
              <button id="remove-avatar-btn" class="btn btn-secondary" style="font-size:0.75rem; padding:0.4rem; border-radius:20px; flex: 1; justify-content: center; background: rgba(239, 68, 68, 0.1); color: #ef4444; border-color: transparent;">
                <i data-lucide="trash-2" style="width:14px; height:14px;"></i> Quitar
              </button>
            </div>
          </div>

          <div style="flex: 1; min-width: 250px;">
            <div style="display: grid; grid-template-columns: 1fr; gap: 1rem; margin-bottom: 1.5rem;">
              <div class="form-group">
                <label class="form-label">Nombre Completo</label>
                <input type="text" id="user-name" value="${user.name}" class="form-input" placeholder="Tu alias">
              </div>
              <div class="form-group">
                <label class="form-label">Email</label>
                <input type="email" id="user-email" value="${user.email}" class="form-input" placeholder="correo@ejemplo.com">
              </div>
            </div>
            <button id="update-profile-btn" class="btn btn-primary" style="font-size: 0.85rem; width:100%; justify-content:center;">
              <i data-lucide="save" style="width:16px; height:16px;"></i> Guardar Cambios del Perfil
            </button>
          </div>
        </div>
      </div>

      <!-- App Settings -->
      <div class="glass" style="padding: 2rem;">
        <h3 style="margin-bottom: 1.5rem; font-size: 1.1rem;">Preferencias de Aplicación</h3>
        <div style="display: flex; flex-direction: column; gap: 1.5rem;">
          <div style="display: flex; justify-content: space-between; align-items: center;">
            <div>
              <p style="font-weight: 600;">Tipo de Agenda</p>
              <p style="font-size: 0.8rem; color: var(--text-secondary);">Cambia entre modo personal o colaborativo.</p>
            </div>
            <select id="agenda-type" class="form-input" style="width: auto;">
              <option value="personal" ${user.role === 'Personal' ? 'selected' : ''}>Personal</option>
              <option value="team" ${user.role === 'Premium' ? 'selected' : ''}>Colaborativo (Premium)</option>
            </select>
          </div>

          <div style="display: flex; justify-content: space-between; align-items: center;">
            <div>
              <p style="font-weight: 600;">Modo Offline</p>
              <p style="font-size: 0.8rem; color: var(--text-secondary);">Permitir el uso de la agenda sin conexión.</p>
            </div>
            <div id="toggle-offline" style="width: 44px; height: 24px; background: ${settings.offlineMode ? 'var(--accent-color)' : 'var(--border-color)'}; border-radius: 12px; position: relative; cursor: pointer;">
              <div style="width: 20px; height: 20px; background: white; border-radius: 50%; position: absolute; top: 2px; ${settings.offlineMode ? 'right: 2px;' : 'left: 2px;'}"></div>
            </div>
          </div>

          <div style="display: flex; justify-content: space-between; align-items: center;">
            <div>
              <p style="font-weight: 600;">Notificaciones</p>
              <p style="font-size: 0.8rem; color: var(--text-secondary);">Recibe alertas de tus tareas.</p>
            </div>
            <div id="toggle-notifications" style="width: 44px; height: 24px; background: ${settings.notifications ? 'var(--accent-color)' : 'var(--border-color)'}; border-radius: 12px; position: relative; cursor: pointer;">
              <div style="width: 20px; height: 20px; background: white; border-radius: 50%; position: absolute; top: 2px; ${settings.notifications ? 'right: 2px;' : 'left: 2px;'}"></div>
            </div>
          </div>
        </div>
      </div>

      <!-- Backup Section -->
      <div class="glass" style="padding: 2rem;">
        <h3 style="margin-bottom: 1.5rem; font-size: 1.1rem;">Copia de Seguridad y Portabilidad</h3>
        <p style="font-size: 0.85rem; color: var(--text-secondary); margin-bottom: 2rem;">Protege tus datos guardándolos físicamente en tu ordenador o restáuralos en otro dispositivo.</p>
        
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1.5rem;">
          <button id="export-btn" class="btn btn-secondary" style="width: 100%; justify-content: center; padding: 1.25rem;">
            <i data-lucide="download-cloud"></i> Descargar Respaldo (.agendamd)
          </button>
          
          <div style="position: relative;">
            <input type="file" id="import-input" style="display: none;" accept=".agendamd,.json">
            <button id="import-btn" class="btn btn-secondary" style="width: 100%; justify-content: center; padding: 1.25rem; border: 1px dashed var(--accent-color); color: var(--accent-color);">
              <i data-lucide="upload-cloud"></i> Restaurar Copia
            </button>
          </div>
        </div>
      </div>
    </div>
  `;
  container.innerHTML = html;
  if (window.lucide) window.lucide.createIcons();

  // --- Profile Handlers ---

  const previewContainer = container.querySelector('#avatar-preview-container');

  const updatePreview = (val) => {
    pendingAvatar = val;
    previewContainer.innerHTML = val.startsWith('data:image') || val.startsWith('http')
      ? `<img src="${val}" style="width:100%; height:100%; object-fit:cover;">`
      : val;
  };

  // Custom Upload (Compression system to prevent localStorage overflow)
  const fileInput = container.querySelector('#custom-avatar-input');
  container.querySelector('#upload-avatar-btn').onclick = () => fileInput.click();

  fileInput.onchange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      showToast('Por favor sube un archivo de imagen', 'error');
      return;
    }

    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const MAX_SIZE = 150; // Optimized size for layout
        let width = img.width;
        let height = img.height;
        
        if (width > height) {
          if (width > MAX_SIZE) {
            height *= MAX_SIZE / width;
            width = MAX_SIZE;
          }
        } else {
          if (height > MAX_SIZE) {
            width *= MAX_SIZE / height;
            height = MAX_SIZE;
          }
        }
        
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        
        const compressedBase64 = canvas.toDataURL('image/webp', 0.8);
        updatePreview(compressedBase64);
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  };

  container.querySelector('#remove-avatar-btn').onclick = () => {
    const name = document.getElementById('user-name').value.trim();
    const initials = name ? name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase() : '?';
    updatePreview(initials);
  };

  container.querySelector('#update-profile-btn').onclick = () => {
    const name = document.getElementById('user-name').value.trim();
    const email = document.getElementById('user-email').value.trim();
    const role = document.getElementById('agenda-type').value === 'team' ? 'Premium' : 'Personal';
    
    // Fallback to initials if they clear the text and don't have an image
    if (!pendingAvatar?.startsWith('data:image') && !pendingAvatar?.startsWith('http')) {
      pendingAvatar = name ? name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase() : '?';
      if (!name) pendingAvatar = '?';
    }

    state.updateUser({ name, email, role, avatar: pendingAvatar });
    showToast('Perfil actualizado correctamente');
    renderSettings(container);
  };

  // --- App Settings Handlers ---
  
  container.querySelector('#toggle-offline').onclick = () => {
    const current = state.data.settings.offlineMode;
    state.updateSettings({ offlineMode: !current });
    renderSettings(container);
    showToast(`Modo Offline ${!current ? 'Activado' : 'Desactivado'}`);
  };

  container.querySelector('#toggle-notifications').onclick = () => {
    const current = state.data.settings.notifications;
    state.updateSettings({ notifications: !current });
    renderSettings(container);
    showToast(`Notificaciones ${!current ? 'Activadas' : 'Desactivadas'}`);
  };

  container.querySelector('#export-btn').onclick = () => {
    state.exportState();
    showToast('Copia de seguridad descargada');
  };

  const importInput = container.querySelector('#import-input');
  container.querySelector('#import-btn').onclick = () => importInput.click();

  importInput.onchange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (confirm('Atención: Esto reemplazará todos tus datos actuales. ¿Deseas continuar?')) {
      try {
        await state.importState(file);
      } catch (err) {
        showToast('Error al importar el archivo', 'error');
      }
    }
    importInput.value = ''; // Reset input
  };
}

import { state } from '../state';
import { showModal, showToast } from '../main';
import { createDatePickerHTML, initDatePicker } from './Calendar';

/**
 * Calculates progress based on date range
 */
function calculateProgress(start, end) {
  const now = new Date();
  const startDate = new Date(start);
  const endDate = new Date(end);

  if (now < startDate) return 0;
  if (now > endDate) return 100;

  const total = endDate - startDate;
  const current = now - startDate;
  return Math.max(0, Math.min(100, Math.round((current / total) * 100)));
}

/**
 * Returns a color based on the progress percentage
 */
function getProgressColor(percentage) {
  if (percentage < 30) return '#3b82f6'; // Blue
  if (percentage < 70) return '#f59e0b'; // Orange
  return '#10b981'; // Green
}

/**
 * Returns a color emoji based on a hex color
 */
function getEmojiForColor(hex) {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  
  if (r > 200 && g < 100 && b < 100) return '🔴';
  if (g > 200 && r < 100 && b < 100) return '🟢';
  if (b > 200 && r < 100 && g < 100) return '🔵';
  if (r > 200 && g > 150 && b < 100) return '🟠';
  if (r > 150 && b > 150 && g < 100) return '🟣';
  if (r > 200 && g > 200 && b < 100) return '🟡';
  return '⚪';
}

export function renderDashboard(container) {
  const { boards } = state.data;

  const renderBoards = () => {
    return boards.map(board => {
      const progress = calculateProgress(board.startDate, board.endDate);
      const barColor = getProgressColor(progress);
      
      return `
        <div class="card glass" data-id="${board.id}">
          <!-- Board Actions -->
          <div class="card-actions">
            <!-- Share Buttons -->
            <button class="card-action-btn whatsapp" data-id="${board.id}" title="Compartir WhatsApp">
              <i data-lucide="message-circle" size="14"></i>
            </button>
            <button class="card-action-btn email" data-id="${board.id}" title="Enviar Gmail">
              <i data-lucide="mail" size="14"></i>
            </button>
            <div style="width: 1px; height: 20px; background: rgba(255,255,255,0.2); margin: 0 4px;"></div>
            <button class="card-action-btn edit" data-id="${board.id}">
              <i data-lucide="edit-3" size="14"></i>
            </button>
            <button class="card-action-btn delete" data-id="${board.id}">
              <i data-lucide="trash-2" size="14"></i>
            </button>
          </div>

          <!-- Card Content -->
          <div style="height: 120px; background: ${board.color}; border-radius: var(--radius-md); margin-bottom: 1rem; position: relative; overflow: hidden;">
            <div style="position: absolute; bottom: 10px; left: 10px; color: white; font-weight: 600;">${board.title}</div>
          </div>
          
          <h3 style="margin-bottom: 0.5rem;">${board.title}</h3>
          <p style="font-size: 0.85rem; color: var(--text-secondary); margin-bottom: 1rem; min-height: 2.5rem;">${board.description}</p>
          
          <div style="font-size: 0.75rem; color: var(--text-secondary); margin-bottom: 0.5rem; display: flex; justify-content: space-between;">
            <span><i data-lucide="calendar" size="10"></i> ${board.startDate}</span>
            <span>Meta: ${board.endDate}</span>
          </div>

          <div class="progress-container" style="background: var(--bg-secondary); height: 8px; border-radius: 4px; overflow: hidden; margin-bottom: 0.5rem;">
            <div class="progress-bar" style="background: ${barColor}; width: ${progress}%; height: 100%; transition: width 1s cubic-bezier(0.4, 0, 0.2, 1);"></div>
          </div>
          
          <div style="display: flex; justify-content: space-between; font-size: 0.75rem;">
            <span style="font-weight: 600;">${progress}% Completado</span>
            <span style="color: ${barColor}">${progress === 100 ? 'Finalizado' : 'En progreso'}</span>
          </div>
        </div>
      `;
    }).join('');
  };

  const html = `
    <header class="section-header" style="margin-bottom: 2rem;">
      <h1 class="section-title"><i data-lucide="layout-dashboard"></i> Panel de Control</h1>
      <p style="color: var(--text-secondary);">Gestiona tus proyectos y comparte tus avances.</p>
    </header>

    <div class="dashboard-grid">
      ${renderBoards()}
      
      <!-- Add New Board Button -->
      <div id="add-board-btn" class="card glass" style="display: flex; flex-direction: column; align-items: center; justify-content: center; border: 2px dashed var(--border-color); background: transparent; cursor: pointer;">
        <div style="background: var(--accent-soft); padding: 1rem; border-radius: 50%; color: var(--accent-color); margin-bottom: 1rem;">
          <i data-lucide="plus" size="32"></i>
        </div>
        <p style="font-weight: 600;">Nuevo Tablero</p>
      </div>
    </div>
  `;

  container.innerHTML = html;

  // --- Handlers ---

  // Share WhatsApp
  container.querySelectorAll('.card-action-btn.whatsapp').forEach(btn => {
    btn.onclick = (e) => {
      e.stopPropagation();
      const id = btn.getAttribute('data-id');
      const board = boards.find(b => b.id === Number(id));
      const prog = calculateProgress(board.startDate, board.endDate);
      const colorIndicator = getEmojiForColor(board.color);
      
      const text = encodeURIComponent(
        `${colorIndicator} *REPORTE DE ACTIVIDAD*\n\n` +
        `📌 *PROYECTO:*\n` +
        `└─ ${board.title}\n\n` +
        `📝 *DESARROLLO:*\n` +
        `└─ ${board.description || 'Sin detalles'}\n\n` +
        `⏳ *PERIODO:*\n` +
        `└─ Del ${board.startDate} al ${board.endDate}\n\n` +
        `📈 *ESTADO:* ${prog}%\n\n` +
        `__________________________\n` +
        `*enviado desde agenda inteligente de MingaDigital*`
      );
      
      window.open(`https://wa.me/?text=${text}`, '_blank');
      showToast('Generando reporte WhatsApp...');
    };
  });

  // Share Email
  container.querySelectorAll('.card-action-btn.email').forEach(btn => {
    btn.onclick = (e) => {
      e.stopPropagation();
      const id = btn.getAttribute('data-id');
      const board = boards.find(b => b.id === Number(id));
      const prog = calculateProgress(board.startDate, board.endDate);
      const recipient = 'mingadigital2024@gmail.com';
      const colorIndicator = getEmojiForColor(board.color);
      
      const subject = encodeURIComponent(`${colorIndicator} REPORTE: ${board.title}`);
      const body = encodeURIComponent(
        `${colorIndicator} REPORTE DE ACTIVIDAD - MingaDigital\n\n` +
        `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n` +
        `  📌 ACTIVIDAD PRINCIPAL:\n` +
        `     ${board.title}\n\n` +
        `  📑 DETALLES DE DESARROLLO:\n` +
        `     ${board.description || 'Sin detalles adicionales'}\n\n` +
        `  ⏳ PERIODO CRONOLÓGICO:\n` +
        `     Del ${board.startDate} al ${board.endDate}\n\n` +
        `  📈 NIVEL DE AVANCE: ${prog}%\n\n` +
        `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n` +
        `enviado desde agenda inteligente de MingaDigital\n` +
        `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`
      );
      
      const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${recipient}&su=${subject}&body=${body}`;
      window.open(gmailUrl, '_blank');
      showToast('Generando reporte Email...');
    };
  });

  // Add Board
  container.querySelector('#add-board-btn').onclick = () => {
    const today = new Date().toISOString().split('T')[0];
    const nextWeek = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

    const modalHtml = `
      <div class="form-group">
        <label class="form-label">Nombre del Tablero</label>
        <input type="text" id="board-name" class="form-input" placeholder="Ej: Rediseño Web">
      </div>
      <div class="form-group">
        <label class="form-label">Descripción</label>
        <textarea id="board-desc" class="form-input" style="height: 60px;" placeholder="Detalles del proyecto..."></textarea>
      </div>
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
        <div class="form-group">
          <label class="form-label">Fecha Inicio</label>
          ${createDatePickerHTML('board-start', today)}
        </div>
        <div class="form-group">
          <label class="form-label">Fecha Fin (Meta)</label>
          ${createDatePickerHTML('board-end', nextWeek)}
        </div>
      </div>
      <div class="form-group">
        <label class="form-label">Color del Tema</label>
        <input type="color" id="board-color" value="#4361ee" style="width: 100%; height: 40px; border: none; border-radius: 8px;">
      </div>
    `;

    showModal('Nuevo Tablero de Trabajo', modalHtml, () => {
      const title = document.getElementById('board-name').value;
      const description = document.getElementById('board-desc').value;
      const startDate = document.getElementById('board-start').value;
      const endDate = document.getElementById('board-end').value;
      const color = document.getElementById('board-color').value;

      if (!title || !startDate || !endDate) {
        showToast('Completa los campos obligatorios', 'error');
        return false;
      }

      state.addBoard({ title, description, startDate, endDate, color });
      renderDashboard(container);
      showToast('Tablero creado correctamente');
      return true;
    });
    setTimeout(() => { initDatePicker('board-start'); initDatePicker('board-end'); }, 10);
    if (window.lucide) window.lucide.createIcons();
  };

  // Edit and Delete handlers (standard implementation below)
  container.querySelectorAll('.card-action-btn.delete').forEach(btn => {
    btn.onclick = (e) => {
      e.stopPropagation();
      const id = btn.getAttribute('data-id');
      const board = boards.find(b => b.id === Number(id));
      showModal('¿Eliminar Tablero?', `<p>¿Estás seguro de que quieres eliminar el tablero "<b>${board.title}</b>"?</p>`, () => {
        state.deleteBoard(id);
        renderDashboard(container);
        showToast('Tablero eliminado');
        return true;
      });
    };
  });

  container.querySelectorAll('.card-action-btn.edit').forEach(btn => {
    btn.onclick = (e) => {
      e.stopPropagation();
      const id = btn.getAttribute('data-id');
      const board = boards.find(b => b.id === Number(id));
      const modalHtml = `
        <div class="form-group"><label class="form-label">Nombre</label><input type="text" id="edit-name" class="form-input" value="${board.title}"></div>
        <div class="form-group"><label class="form-label">Descripción</label><textarea id="edit-desc" class="form-input" style="height: 60px;">${board.description}</textarea></div>
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
          <div class="form-group"><label class="form-label">Inicio</label>${createDatePickerHTML('edit-start', board.startDate)}</div>
          <div class="form-group"><label class="form-label">Fin</label>${createDatePickerHTML('edit-end', board.endDate)}</div>
        </div>
      `;
      showModal('Editar Tablero', modalHtml, () => {
        const title = document.getElementById('edit-name').value;
        const description = document.getElementById('edit-desc').value;
        const startDate = document.getElementById('edit-start').value;
        const endDate = document.getElementById('edit-end').value;
        state.updateBoard(id, { title, description, startDate, endDate });
        renderDashboard(container);
        showToast('Cambios guardados');
        return true;
      });
      setTimeout(() => { initDatePicker('edit-start'); initDatePicker('edit-end'); }, 10);
      if (window.lucide) window.lucide.createIcons();
    };
  });

  if (window.lucide) window.lucide.createIcons();
}

import { state } from '../state';
import { showModal, showToast } from '../main';

// Categories mapping
const CATEGORIES = {
  clientes: { label: 'Clientes', color: '#f97316', icon: 'briefcase' },
  trabajo: { label: 'Trabajo', color: '#3b82f6', icon: 'building-2' },
  estudiantes: { label: 'Estudiantes', color: '#10b981', icon: 'graduation-cap' },
  familia: { label: 'Familia', color: '#ef4444', icon: 'heart' },
  amigos: { label: 'Amigos', color: '#8b5cf6', icon: 'users' },
};

// State for active filter
let currentFilter = 'all';

export function renderContacts(container) {
  const contacts = state.data.contacts || [];
  
  // Filter contacts
  const filteredContacts = currentFilter === 'all' 
    ? contacts 
    : contacts.filter(c => c.category === currentFilter);

  // Sorting alphabetically by name
  filteredContacts.sort((a, b) => a.name.localeCompare(b.name));

  const html = `
    <header class="section-header" style="margin-bottom: 2rem; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:1rem;">
      <div>
        <h1 class="section-title"><i data-lucide="contact"></i> Libreta de Contactos</h1>
        <p style="color: var(--text-secondary);">Organiza a tus clientes, equipo, amigos y familiares.</p>
      </div>
      <button id="add-contact-btn" class="btn btn-primary" style="display:flex; align-items:center; gap:0.5rem; white-space:nowrap;">
        <i data-lucide="user-plus"></i> Nuevo Contacto
      </button>
    </header>

    <!-- Filters -->
    <div style="display:flex; gap:0.5rem; margin-bottom: 2rem; overflow-x:auto; padding-bottom:0.5rem;" class="hide-scrollbar">
      <button class="filter-btn ${currentFilter === 'all' ? 'active' : ''}" data-filter="all" 
        style="padding:0.5rem 1rem; border-radius:20px; border:none; cursor:pointer; font-size:0.85rem; font-weight:600; transition:all 0.2s;
        background:${currentFilter === 'all' ? 'var(--accent-color)' : 'var(--bg-secondary)'};
        color:${currentFilter === 'all' ? 'white' : 'var(--text-primary)'}; white-space:nowrap;">
        Todos (${contacts.length})
      </button>
      ${Object.entries(CATEGORIES).map(([key, cat]) => `
        <button class="filter-btn ${currentFilter === key ? 'active' : ''}" data-filter="${key}" 
          style="padding:0.5rem 1rem; border-radius:20px; border:none; cursor:pointer; font-size:0.85rem; font-weight:600; transition:all 0.2s; display:flex; align-items:center; gap:0.4rem; white-space:nowrap;
          background:${currentFilter === key ? cat.color : 'var(--bg-secondary)'};
          color:${currentFilter === key ? 'white' : 'var(--text-primary)'};">
          <i data-lucide="${cat.icon}" style="width:14px; height:14px;"></i> ${cat.label}
        </button>
      `).join('')}
    </div>

    <!-- Contacts Grid -->
    ${filteredContacts.length === 0 ? `
      <div style="text-align:center; padding: 4rem 2rem; color:var(--text-secondary); background:var(--bg-secondary); border-radius:16px;">
        <i data-lucide="users-2" style="width:48px; height:48px; opacity:0.5; margin-bottom:1rem;"></i>
        <h3>No hay contactos para mostrar</h3>
        <p style="margin-top:0.5rem; font-size:0.9rem;">Intenta añadir uno o cambia el filtro actual.</p>
      </div>
    ` : `
      <div style="display:grid; grid-template-columns:repeat(auto-fill, minmax(300px, 1fr)); gap:1.5rem;">
        ${filteredContacts.map(contact => {
          const cat = CATEGORIES[contact.category] || CATEGORIES['trabajo'];
          // Avatar generator (first letter)
          const avatarLetter = contact.name.trim().charAt(0).toUpperCase() || '?';
          
          return `
            <div class="glass contact-card" style="padding:1.5rem; display:flex; flex-direction:column; gap:1.2rem; transition:transform 0.2s; cursor:default;"
              onmouseover="this.style.transform='translateY(-4px)'" onmouseout="this.style.transform='translateY(0)'">
              
              <div style="display:flex; justify-content:space-between; align-items:flex-start;">
                <div style="display:flex; gap:1rem; align-items:center;">
                  <div style="width:50px; height:50px; border-radius:50%; background:var(--accent-soft); color:var(--accent-color); font-size:1.5rem; font-weight:700; display:flex; align-items:center; justify-content:center; flex-shrink:0;">
                    ${avatarLetter}
                  </div>
                  <div>
                    <h3 style="font-size:1.1rem; line-height:1.2; word-break:break-word;">${contact.name}</h3>
                    <span style="display:inline-flex; align-items:center; gap:4px; font-size:0.7rem; font-weight:700; color:${cat.color}; background:${cat.color}15; padding:2px 8px; border-radius:12px; margin-top:0.4rem;">
                      <i data-lucide="${cat.icon}" style="width:10px; height:10px;"></i> ${cat.label.toUpperCase()}
                    </span>
                  </div>
                </div>
                
                <div style="display:flex; gap:0.2rem;">
                  <button class="edit-contact-btn" data-id="${contact.id}" style="background:none; border:none; color:var(--text-secondary); cursor:pointer; padding:6px; border-radius:6px; transition:all 0.2s;" onmouseover="this.style.background='var(--bg-primary)'; this.style.color='var(--accent-color)';" onmouseout="this.style.background='none'; this.style.color='var(--text-secondary)';">
                    <i data-lucide="pencil" style="width:16px; height:16px;"></i>
                  </button>
                  <button class="delete-contact-btn" data-id="${contact.id}" style="background:none; border:none; color:var(--text-secondary); cursor:pointer; padding:6px; border-radius:6px; transition:all 0.2s;" onmouseover="this.style.background='rgba(239, 68, 68, 0.1)'; this.style.color='#ef4444';" onmouseout="this.style.background='none'; this.style.color='var(--text-secondary)';">
                    <i data-lucide="trash-2" style="width:16px; height:16px;"></i>
                  </button>
                </div>
              </div>

              <div style="display:flex; flex-direction:column; gap:0.5rem;">
                <a href="tel:${contact.phone || ''}" style="display:flex; align-items:center; gap:0.75rem; color:var(--text-primary); text-decoration:none; font-size:0.9rem; padding:0.5rem; border-radius:8px; transition:background 0.2s;" onmouseover="this.style.background='var(--bg-secondary)'" onmouseout="this.style.background='transparent'">
                  <div style="width:32px; height:32px; border-radius:50%; background:var(--bg-secondary); display:flex; align-items:center; justify-content:center; color:var(--text-secondary);">
                    <i data-lucide="phone" style="width:16px; height:16px;"></i>
                  </div>
                  ${contact.phone || '<span style="color:var(--text-secondary); font-style:italic;">Sin teléfono</span>'}
                </a>
                
                <a href="mailto:${contact.email || ''}" style="display:flex; align-items:center; gap:0.75rem; color:var(--text-primary); text-decoration:none; font-size:0.9rem; padding:0.5rem; border-radius:8px; transition:background 0.2s;" onmouseover="this.style.background='var(--bg-secondary)'" onmouseout="this.style.background='transparent'">
                  <div style="width:32px; height:32px; border-radius:50%; background:var(--bg-secondary); display:flex; align-items:center; justify-content:center; color:var(--text-secondary);">
                    <i data-lucide="mail" style="width:16px; height:16px;"></i>
                  </div>
                  <span style="word-break:break-all;">${contact.email || '<span style="color:var(--text-secondary); font-style:italic;">Sin email</span>'}</span>
                </a>
              </div>

              ${contact.notes ? `
                <div style="font-size:0.8rem; color:var(--text-secondary); padding-top:1rem; border-top:1px solid var(--border-color); line-height:1.4;">
                  ${contact.notes}
                </div>
              ` : ''}

            </div>
          `;
        }).join('')}
      </div>
    `}
  `;

  container.innerHTML = html;
  
  if (window.lucide) window.lucide.createIcons();

  // --- Filter Logic ---
  container.querySelectorAll('.filter-btn').forEach(btn => {
    btn.onclick = () => {
      currentFilter = btn.getAttribute('data-filter');
      renderContacts(container);
    };
  });

  // --- Form HTML Template ---
  const getContactFormHTML = (contact = {}) => `
    <div style="display: flex; flex-direction: column; gap: 1rem;">
      <div class="form-group">
        <label class="form-label">Nombre Completo *</label>
        <input type="text" id="contact-name" class="form-input" placeholder="Ej: Maria Lopez" value="${contact.name || ''}" required>
      </div>
      
      <div class="form-group">
        <label class="form-label">Categoría</label>
        <select id="contact-category" class="form-input" style="appearance:auto; background-color:var(--bg-secondary);">
          ${Object.entries(CATEGORIES).map(([key, cat]) => `
            <option value="${key}" ${contact.category === key ? 'selected' : ''}>${cat.label}</option>
          `).join('')}
        </select>
      </div>

      <div style="display:grid; grid-template-columns:1fr 1fr; gap:1rem;">
        <div class="form-group">
          <label class="form-label">Teléfono</label>
          <input type="tel" id="contact-phone" class="form-input" placeholder="+34 600..." value="${contact.phone || ''}">
        </div>
        <div class="form-group">
          <label class="form-label">Email</label>
          <input type="email" id="contact-email" class="form-input" placeholder="maria@correo.com" value="${contact.email || ''}">
        </div>
      </div>
      
      <div class="form-group">
        <label class="form-label">Notas Adicionales (Opcional)</label>
        <textarea id="contact-notes" class="form-input" style="height: 60px;" placeholder="Detalles de la persona, empresa, etc...">${contact.notes || ''}</textarea>
      </div>
    </div>
  `;

  // --- Add Contact ---
  container.querySelector('#add-contact-btn').onclick = () => {
    showModal('Nuevo Contacto', getContactFormHTML(), () => {
      const name = document.getElementById('contact-name').value.trim();
      const phone = document.getElementById('contact-phone').value.trim();
      const email = document.getElementById('contact-email').value.trim();
      const category = document.getElementById('contact-category').value;
      const notes = document.getElementById('contact-notes').value.trim();

      if (!name) {
        showToast('El nombre es obligatorio', 'error');
        return false;
      }

      state.addContact({ name, phone, email, category, notes });
      renderContacts(container);
      showToast('Contacto añadido exitosamente');
      return true;
    });
  };

  // --- Edit Contact ---
  container.querySelectorAll('.edit-contact-btn').forEach(btn => {
    btn.onclick = (e) => {
      e.stopPropagation();
      const id = btn.getAttribute('data-id');
      const contact = contacts.find(c => c.id === Number(id));
      if (!contact) return;

      showModal('Editar Contacto', getContactFormHTML(contact), () => {
        const name = document.getElementById('contact-name').value.trim();
        const phone = document.getElementById('contact-phone').value.trim();
        const email = document.getElementById('contact-email').value.trim();
        const category = document.getElementById('contact-category').value;
        const notes = document.getElementById('contact-notes').value.trim();

        if (!name) {
          showToast('El nombre es obligatorio', 'error');
          return false;
        }

        state.updateContact(id, { name, phone, email, category, notes });
        renderContacts(container);
        showToast('Contacto actualizado');
        return true;
      });
    };
  });

  // --- Delete Contact ---
  container.querySelectorAll('.delete-contact-btn').forEach(btn => {
    btn.onclick = (e) => {
      e.stopPropagation();
      const id = btn.getAttribute('data-id');
      const contact = contacts.find(c => c.id === Number(id));
      if (!contact) return;

      showModal('¿Eliminar Contacto?', `
        <div style="text-align:center;">
          <i data-lucide="alert-triangle" style="width:48px; height:48px; color:#ef4444; margin:0 auto 1rem;"></i>
          <p>¿Estás seguro de que quieres eliminar a <b>${contact.name}</b> de tu libreta?</p>
          <p style="font-size:0.85rem; color:var(--text-secondary); margin-top:0.5rem;">Esta acción no se puede deshacer.</p>
        </div>
      `, () => {
        state.deleteContact(id);
        renderContacts(container);
        showToast('Contacto eliminado permanentemente', 'info');
        return true;
      });
      if (window.lucide) window.lucide.createIcons();
    };
  });
}

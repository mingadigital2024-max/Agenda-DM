import { state } from '../state';
import { showModal, showToast } from '../main';

// Paper styles for the editor and PDF
const PAPER_STYLES = {
  blank: {
    background: '#ffffff',
    color: '#333333',
    css: ''
  },
  lined: {
    background: '#ffffff',
    color: '#333333',
    css: `
      background-image: linear-gradient(#e5e7eb 1px, transparent 1px);
      background-size: 100% 2rem;
      background-position: 0 1.9rem;
      line-height: 2rem;
    `
  }
};

export function renderNotes(container) {
  const notes = state.data.notes || [];
  
  // Sort notes by updated exact date (newest first)
  notes.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));

  const html = `
    <header class="section-header" style="margin-bottom: 2rem; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:1rem;">
      <div>
        <h1 class="section-title"><i data-lucide="sticky-note"></i> Mis Notas</h1>
        <p style="color: var(--text-secondary);">Apuntes, ideas y cuadernos digitales.</p>
      </div>
      <button id="add-note-btn" class="btn btn-primary" style="display:flex; align-items:center; gap:0.5rem;">
        <i data-lucide="plus-circle"></i> Nueva Nota
      </button>
    </header>

    ${notes.length === 0 ? `
      <div style="text-align:center; padding: 4rem 2rem; color:var(--text-secondary); background:var(--bg-secondary); border-radius:16px;">
        <i data-lucide="book-open" style="width:48px; height:48px; opacity:0.5; margin-bottom:1rem;"></i>
        <h3>Tu cuaderno está vacío</h3>
        <p style="margin-top:0.5rem; font-size:0.9rem;">Crea tu primera nota para empezar a escribir.</p>
      </div>
    ` : `
      <div style="display:grid; grid-template-columns:repeat(auto-fill, minmax(280px, 1fr)); gap:1.5rem;">
        ${notes.map(note => `
          <div class="glass note-card" style="padding:1.5rem; display:flex; flex-direction:column; gap:1rem; cursor:pointer; transition:transform 0.2s;" data-id="${note.id}" onmouseover="this.style.transform='translateY(-4px)'" onmouseout="this.style.transform='translateY(0)'">
            <div style="display:flex; justify-content:space-between; align-items:flex-start;">
              <h3 style="font-size:1.1rem; font-weight:700; color:var(--text-primary); margin:0; word-break:break-word;">${note.title || 'Sin Título'}</h3>
              <div style="display:flex; gap:0.3rem;">
                <button class="delete-note-btn" data-id="${note.id}" style="background:none; border:none; color:var(--text-secondary); padding:4px; border-radius:6px; cursor:pointer;" title="Eliminar" onmouseover="this.style.background='rgba(239, 68, 68, 0.1)'; this.style.color='#ef4444';" onmouseout="this.style.background='none'; this.style.color='var(--text-secondary)';">
                  <i data-lucide="trash" style="width:16px; height:16px;"></i>
                </button>
              </div>
            </div>
            
            <p style="font-size:0.9rem; color:var(--text-secondary); overflow:hidden; display:-webkit-box; -webkit-line-clamp:4; -webkit-box-orient:vertical; margin:0; line-height:1.5;">
              ${note.content || '...'}
            </p>
            
            <div style="margin-top:auto; font-size:0.75rem; color:var(--text-secondary); display:flex; justify-content:space-between; align-items:center; border-top:1px solid var(--border-color); padding-top:0.8rem;">
              <span>Modificado: ${new Date(note.updatedAt).toLocaleDateString()}</span>
              <span style="background:var(--bg-secondary); padding:2px 8px; border-radius:12px; font-weight:600;">
                ${note.paper === 'lined' ? 'Rayada' : 'Blanco'}
              </span>
            </div>
          </div>
        `).join('')}
      </div>
    `}
  `;

  container.innerHTML = html;
  if (window.lucide) window.lucide.createIcons();

  // --- Handlers ---
  
  const openEditor = (noteId = null) => {
    const isNew = !noteId;
    const note = isNew ? { title: '', content: '', paper: 'lined' } : notes.find(n => n.id === Number(noteId));
    if (!note) return;
    
    // We will render a custom full-screen modal manually for better distraction-free writing
    let overlay = document.querySelector('.note-editor-overlay');
    if (!overlay) {
      overlay = document.createElement('div');
      overlay.className = 'note-editor-overlay';
      overlay.style.position = 'fixed';
      overlay.style.top = '0'; overlay.style.left = '0'; overlay.style.right = '0'; overlay.style.bottom = '0';
      overlay.style.background = 'var(--bg-primary)';
      overlay.style.zIndex = '3000';
      overlay.style.display = 'flex';
      overlay.style.flexDirection = 'column';
      overlay.style.transition = 'opacity 0.2s';
      document.body.appendChild(overlay);
    }
    
    const renderEditorContent = () => {
      const isLined = note.paper === 'lined';
      const paperCss = isLined ? PAPER_STYLES.lined.css : PAPER_STYLES.blank.css;
      
      overlay.innerHTML = `
        <header style="padding: 1rem 2rem; border-bottom: 1px solid var(--border-color); display:flex; justify-content:space-between; align-items:center; background:var(--bg-primary);">
          <div style="display:flex; align-items:center; gap:1rem;">
            <button id="editor-close" class="btn btn-secondary" style="padding:0.5rem;"><i data-lucide="arrow-left"></i> Volver</button>
            <span style="color:var(--text-secondary); font-size:0.9rem;">${isNew ? 'Nueva Nota' : 'Editando Nota'}</span>
          </div>
          <div style="display:flex; align-items:center; gap:1rem;">
            <div style="display:flex; align-items:center; gap:0.5rem; background:var(--bg-secondary); padding:0.3rem; border-radius:20px;">
              <button id="btn-blank-paper" style="background:${!isLined ? 'var(--accent-color)' : 'transparent'}; color:${!isLined ? 'white' : 'var(--text-secondary)'}; border:none; padding:0.4rem 1rem; border-radius:15px; cursor:pointer; font-size:0.8rem; font-weight:600; transition:all 0.2s;">Blanco</button>
              <button id="btn-lined-paper" style="background:${isLined ? 'var(--accent-color)' : 'transparent'}; color:${isLined ? 'white' : 'var(--text-secondary)'}; border:none; padding:0.4rem 1rem; border-radius:15px; cursor:pointer; font-size:0.8rem; font-weight:600; transition:all 0.2s;">Rayado</button>
            </div>
            ${!isNew ? `<button id="editor-export" class="btn btn-secondary" style="padding:0.5rem 1rem;"><i data-lucide="file-down"></i> Exportar PDF</button>` : ''}
            <button id="editor-save" class="btn btn-primary" style="padding:0.5rem 1.5rem;"><i data-lucide="save"></i> Guardar</button>
          </div>
        </header>

        <div style="flex:1; overflow-y:auto; padding: 2rem; display:flex; justify-content:center; background:var(--bg-secondary);">
          <div id="paper-container" style="width:100%; max-width:800px; background:#ffffff; color:#333333; min-height:80vh; padding:3rem; border-radius:8px; box-shadow:0 10px 30px rgba(0,0,0,0.1); display:flex; flex-direction:column;">
            
            <input type="text" id="note-title-input" placeholder="Título de la nota..." value="${note.title}" 
              style="width:100%; border:none; border-bottom:2px solid #e5e7eb; background:transparent; font-size:2rem; font-weight:800; color:#111827; margin-bottom:1rem; padding-bottom:0.5rem; outline:none; font-family:'Outfit', sans-serif;">
            
            <textarea id="note-content-input" placeholder="Comienza a escribir aquí..." 
              style="flex:1; width:100%; border:none; background:transparent; font-size:1.1rem; color:#374151; resize:none; outline:none; font-family:'Inter', sans-serif; ${paperCss}">${note.content}</textarea>
          
          </div>
        </div>
      `;
      if (window.lucide) window.lucide.createIcons();

      // Handlers inside editor
      overlay.querySelector('#editor-close').onclick = () => {
        overlay.remove();
        renderNotes(container); // Re-render to show updates if saved
      };

      currentTitleInput = overlay.querySelector('#note-title-input');
      currentContentInput = overlay.querySelector('#note-content-input');

      // Paper switchers
      overlay.querySelector('#btn-blank-paper').onclick = () => {
        note.paper = 'blank';
        note.title = currentTitleInput.value;
        note.content = currentContentInput.value;
        renderEditorContent();
      };
      
      overlay.querySelector('#btn-lined-paper').onclick = () => {
        note.paper = 'lined';
        note.title = currentTitleInput.value;
        note.content = currentContentInput.value;
        renderEditorContent();
      };

      // Save logic
      overlay.querySelector('#editor-save').onclick = () => {
        const title = currentTitleInput.value.trim();
        const content = currentContentInput.value.trim();
        
        if (!title && !content) {
          showToast('La nota está vacía', 'error');
          return;
        }

        if (isNew) {
          state.addNote({ title, content, paper: note. पेपर || note.paper });
          showToast('Nota creada');
          overlay.remove();
          renderNotes(container);
        } else {
          state.updateNote(noteId, { title, content, paper: note.paper });
          showToast('Nota guardada correctamente');
        }
      };

      // PDF Export logic
      if (!isNew) {
        overlay.querySelector('#editor-export').onclick = () => {
          const title = currentTitleInput.value.trim() || 'Nota';
          const content = currentContentInput.value.trim() || '';
          
          exportToPDF(title, content, note.paper);
        };
      }
    };
    
    let currentTitleInput, currentContentInput;
    renderEditorContent();
  };

  const exportToPDF = (title, content, paperType) => {
    if (typeof window.html2pdf === 'undefined') {
      showToast('Cargando motor PDF, intenta de nuevo en un segundo...', 'error');
      return;
    }

    const isLined = paperType === 'lined';
    const formattedContent = content.replace(/\n/g, '<br>');
    const { user } = state.data;
    
    const htmlString = `
      <div style="font-family: 'Inter', sans-serif; padding: 40px; width: 800px; background: white; color: black;">
        <div style="text-align: left; font-size: 11px; color: #6b7280; margin-bottom: 40px; border-bottom: 1px solid #f3f4f6; padding-bottom: 5px; display: flex; justify-content: space-between;">
          <div style="flex: 1; min-width: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">
            Documento generado por <strong>${user.name || state.currentUser}</strong> ${user.email ? `&lt;${user.email}&gt;` : ''} - <em>Agenda.MD</em>
          </div>
          <div><strong>${new Date().toLocaleDateString()}</strong></div>
        </div>
        <h1 style="font-family: 'Outfit', sans-serif; font-size: 28px; color: #111827; margin-bottom: 20px; border-bottom: 2px solid #e5e7eb; padding-bottom: 10px;">
          ${title}
        </h1>
        <div style="font-size: 16px; color: #374151; ${isLined ? PAPER_STYLES.lined.css : ''}">
          ${formattedContent}
        </div>
      </div>
    `;

    const opt = {
      margin:       15,
      filename:     `${title.replace(/[^a-z0-9]/gi, '_').toLowerCase() || 'nota'}.pdf`,
      image:        { type: 'jpeg', quality: 0.98 },
      html2canvas:  { scale: 2, useCORS: true },
      jsPDF:        { unit: 'mm', format: 'a4', orientation: 'portrait' }
    };

    showToast('Generando PDF...', 'info');
    
    window.html2pdf().set(opt).from(htmlString).save().then(() => {
      showToast('¡PDF descargado!');
    }).catch(err => {
      console.error(err);
      showToast('Error al exportar a PDF', 'error');
    });
  };

  // Add Note Button
  container.querySelector('#add-note-btn').onclick = () => openEditor();

  // Open existing note
  container.querySelectorAll('.note-card').forEach(card => {
    card.onclick = (e) => {
      if (e.target.closest('.delete-note-btn')) return; // Avoid opening when clicking delete
      openEditor(card.getAttribute('data-id'));
    };
  });

  // Delete note
  container.querySelectorAll('.delete-note-btn').forEach(btn => {
    btn.onclick = (e) => {
      e.stopPropagation();
      const noteId = btn.getAttribute('data-id');
      const noteTitle = notes.find(n => n.id == noteId)?.title || 'esta nota';
      
      showModal('¿Eliminar Nota?', `
        <div style="text-align:center;">
          <i data-lucide="alert-triangle" style="width:48px; height:48px; color:#ef4444; margin:0 auto 1rem;"></i>
          <p>¿Borrar permanentemente <b>${noteTitle}</b>?</p>
        </div>
      `, () => {
        state.deleteNote(noteId);
        renderNotes(container);
        showToast('Nota eliminada');
        return true;
      });
      if (window.lucide) window.lucide.createIcons();
    };
  });
}

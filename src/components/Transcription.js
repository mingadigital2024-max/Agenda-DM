import { state } from '../state';
import { showModal, showToast } from '../main';
import { createDatePickerHTML, initDatePicker } from './Calendar';

export function renderTranscription(container) {
  const html = `
    <header class="section-header" style="margin-bottom: 2rem;">
      <h1 class="section-title"><i data-lucide="mic"></i> Transcripción Inteligente</h1>
      <p style="color: var(--text-secondary);">Dicta tus ideas y conviértelas rápidamente en eventos para tu calendario.</p>
    </header>

    <div class="glass" style="padding: 2rem; display: flex; flex-direction: column; gap: 1.5rem; position: relative;">
      
      <!-- Status Indicator -->
      <div id="transcription-status" style="display:none; align-items:center; gap:0.5rem; color:#ef4444; font-weight:600; font-size:0.9rem; animation: pulse 2s infinite;">
        <span style="width:10px; height:10px; background:#ef4444; border-radius:50%; display:inline-block;"></span>
        Escuchando...
      </div>

      <textarea id="transcription-text" class="form-input" style="height: 300px; font-size: 1.1rem; line-height: 1.6; resize: none; padding: 1.5rem;" placeholder="Presiona el icono del micrófono para empezar a dictar, o escribe tu texto aquí..."></textarea>
      
      <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem;">
        
        <!-- Controls Left -->
        <div style="display: flex; gap: 1rem; align-items: center;">
          <button id="btn-record" class="btn" style="background: #ef4444; color: white; display: flex; align-items: center; gap: 0.5rem; border-radius: 50px; padding: 0.75rem 1.5rem;">
            <i data-lucide="mic"></i> <span id="record-text">Grabar</span>
          </button>
          
          <button id="btn-speak" class="btn" style="background: var(--bg-primary); color: var(--text-primary); border: 1px solid var(--border-color); display: flex; align-items: center; gap: 0.5rem; border-radius: 50px;">
            <i data-lucide="volume-2"></i> Leer Texto
          </button>

          <button id="btn-clear" class="btn" style="background: rgba(239, 68, 68, 0.1); color: #ef4444; border: 1px solid rgba(239, 68, 68, 0.2); display: flex; align-items: center; gap: 0.5rem; border-radius: 50px; transition: all 0.2s;" onmouseover="this.style.background='rgba(239, 68, 68, 0.2)'" onmouseout="this.style.background='rgba(239, 68, 68, 0.1)'">
            <i data-lucide="trash-2"></i> Limpiar
          </button>
        </div>

        <!-- Controls Right -->
        <div>
          <button id="btn-agenda" class="btn btn-primary" style="display: flex; align-items: center; gap: 0.5rem;">
            <i data-lucide="calendar-plus"></i> Guardar en Calendario
          </button>
        </div>

      </div>
    </div>
    <style>
      @keyframes pulse {
        0% { opacity: 1; }
        50% { opacity: 0.5; }
        100% { opacity: 1; }
      }
    </style>
  `;

  container.innerHTML = html;
  if (window.lucide) window.lucide.createIcons();

  const textArea = document.getElementById('transcription-text');
  const btnRecord = document.getElementById('btn-record');
  const recordText = document.getElementById('record-text');
  const recordIcon = btnRecord.querySelector('i');
  const btnSpeak = document.getElementById('btn-speak');
  const btnClear = document.getElementById('btn-clear');
  const btnAgenda = document.getElementById('btn-agenda');
  const statusIndicator = document.getElementById('transcription-status');

  // --- Speech to Text (Recognition) ---
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  let recognition = null;
  let isRecording = false;

  if (SpeechRecognition) {
    recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'es-ES';

    recognition.onresult = (event) => {
      let finalTranscript = '';
      let interimTranscript = '';
      
      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) {
          finalTranscript += event.results[i][0].transcript;
        } else {
          interimTranscript += event.results[i][0].transcript;
        }
      }

      // Preserve existing text that was already final
      if (finalTranscript) {
        const existing = textArea.value.trim();
        textArea.value = existing ? existing + ' ' + finalTranscript : finalTranscript;
      }
    };

    recognition.onerror = (event) => {
      console.error("Speech recognition error", event.error);
      if (event.error === 'not-allowed') {
        showToast('Permiso de micrófono denegado', 'error');
        stopRecording();
      }
    };

    recognition.onend = () => {
      // If still supposed to be recording, restart it (continuous listener workaround)
      if (isRecording) {
        recognition.start();
      }
    };
  } else {
    showToast('Tu navegador no soporta el reconocimiento de voz', 'error');
    btnRecord.style.opacity = '0.5';
    btnRecord.style.cursor = 'not-allowed';
  }

  const startRecording = () => {
    if (!recognition) return;
    try {
      recognition.start();
      isRecording = true;
      btnRecord.style.background = 'var(--text-secondary)';
      recordText.textContent = 'Detener';
      if (window.lucide) {
        recordIcon.setAttribute('data-lucide', 'square');
        window.lucide.createIcons();
      }
      statusIndicator.style.display = 'flex';
    } catch (e) {
      console.error(e);
    }
  };

  const stopRecording = () => {
    if (!recognition) return;
    isRecording = false;
    recognition.stop();
    btnRecord.style.background = '#ef4444';
    recordText.textContent = 'Grabar';
    if (window.lucide) {
      recordIcon.setAttribute('data-lucide', 'mic');
      window.lucide.createIcons();
    }
    statusIndicator.style.display = 'none';
  };

  btnRecord.onclick = () => {
    if (isRecording) {
      stopRecording();
    } else {
      startRecording();
    }
  };

  // --- Text to Speech (Synthesis) ---
  btnSpeak.onclick = () => {
    const text = textArea.value.trim();
    if (!text) {
      showToast('No hay texto para leer', 'error');
      return;
    }
    
    // Stop any ongoing speech
    window.speechSynthesis.cancel();
    
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'es-ES';
    utterance.rate = 1.0;
    
    // UI feedback during speech
    btnSpeak.style.background = 'var(--accent-color)';
    btnSpeak.style.color = 'white';
    
    utterance.onend = () => {
      btnSpeak.style.background = 'var(--bg-primary)';
      btnSpeak.style.color = 'var(--text-primary)';
    };
    
    window.speechSynthesis.speak(utterance);
  };

  btnClear.onclick = () => {
    if (!textArea.value.trim()) return;
    
    showModal('¿Limpiar texto?', `
      <div style="text-align:center; padding: 1rem 0;">
        <i data-lucide="alert-circle" style="width:48px; height:48px; color:#ef4444; margin-bottom:1rem;"></i>
        <p>¿Estás seguro de que deseas eliminar todo el texto transcrito?</p>
      </div>
    `, () => {
      textArea.value = '';
      return true; // close modal
    });
    
    if (window.lucide) window.lucide.createIcons();
  };

  // --- Save to Calendar ---
  btnAgenda.onclick = () => {
    const text = textArea.value.trim();
    if (!text) {
      showToast('Escribe o dicta algo primero', 'error');
      return;
    }

    const today = new Date().toISOString().split('T')[0];
    
    const modalHtml = `
      <div class="form-group">
        <label class="form-label">Resumen / Título de la Actividad</label>
        <input type="text" id="trans-event-title" class="form-input" placeholder="Ej: Llamar al cliente..." value="Nota transcrita">
      </div>
      <div class="form-group">
        <label class="form-label">Contenido Transcrito</label>
        <textarea id="trans-event-desc" class="form-input" style="height: 100px;">${text}</textarea>
      </div>
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
        <div class="form-group">
          <label class="form-label">Fecha</label>
          ${createDatePickerHTML('trans-event-date', today)}
        </div>
        <div class="form-group">
          <label class="form-label">Hora</label>
          <input type="time" id="trans-event-time" class="form-input">
        </div>
      </div>
      <div class="form-group">
        <label class="form-label">Color del Evento</label>
        <input type="color" id="trans-event-color" value="#8b5cf6" style="width: 100%; height: 45px; border: none; border-radius: 12px; cursor: pointer;">
      </div>
    `;

    showModal('Agendar Transcripción', modalHtml, () => {
      const title = document.getElementById('trans-event-title').value;
      const date = document.getElementById('trans-event-date').value;
      const time = document.getElementById('trans-event-time').value;
      const description = document.getElementById('trans-event-desc').value;
      const color = document.getElementById('trans-event-color').value;

      if (!title || !date) {
        showToast('Debes indicar al menos un título y fecha', 'error');
        return false;
      }

      state.addEvent({ title, date, time, description, color, category: 'general' });
      showToast('¡Transcripción agendada con éxito!');
      
      // Clean up text as requested (temporary/disposable logic)
      textArea.value = '';
      if (isRecording) stopRecording();
      
      return true;
    });

    // Initialize custom date picker
    setTimeout(() => initDatePicker('trans-event-date'), 10);
  };
}

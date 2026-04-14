import { state } from '../state';
import { showModal, showToast } from '../main';

// --- Colombian Holidays Engine (Ley Emiliani & Computus) ---
function getEaster(year) {
  const f = Math.floor, G = year % 19, C = f(year / 100);
  const H = (C - f(C / 4) - f((8 * C + 13) / 25) + 19 * G + 15) % 30;
  const I = H - f(H / 28) * (1 - f(29 / (H + 1)) * f((21 - G) / 11));
  const J = (year + f(year / 4) + I + 2 - C + f(C / 4)) % 7;
  const L = I - J, month = 3 + f((L + 40) / 44), day = L + 28 - 31 * f(month / 4);
  return new Date(year, month - 1, day);
}

function addDays(date, days) {
  const r = new Date(date);
  r.setDate(r.getDate() + days);
  return r;
}

function nextMonday(date) {
  const r = new Date(date), day = r.getDay();
  if (day !== 1) r.setDate(r.getDate() + (day === 0 ? 1 : 8 - day));
  return r;
}

function getColombianHolidays(year) {
  const easter = getEaster(year);
  const holidays = [
    { date: new Date(year, 0, 1), name: "Año Nuevo" },
    { date: new Date(year, 4, 1), name: "Día del Trabajo" },
    { date: new Date(year, 6, 20), name: "Independencia" },
    { date: new Date(year, 7, 7), name: "Batalla Boyacá" },
    { date: new Date(year, 11, 8), name: "Inmaculada" },
    { date: new Date(year, 11, 25), name: "Navidad" },
    { date: addDays(easter, -3), name: "Jueves Santo" },
    { date: addDays(easter, -2), name: "Viernes Santo" },
    { date: nextMonday(new Date(year, 0, 6)), name: "Reyes Magos" },
    { date: nextMonday(new Date(year, 2, 19)), name: "San José" },
    { date: nextMonday(addDays(easter, 43)), name: "Ascensión" },
    { date: nextMonday(addDays(easter, 64)), name: "Corpus Christi" },
    { date: nextMonday(addDays(easter, 71)), name: "Sdo. Corazón" },
    { date: nextMonday(new Date(year, 5, 29)), name: "S. Pedro y Pablo" },
    { date: nextMonday(new Date(year, 7, 15)), name: "Asunción" },
    { date: nextMonday(new Date(year, 9, 12)), name: "Día de la Raza" },
    { date: nextMonday(new Date(year, 10, 1)), name: "Todos los Santos" },
    { date: nextMonday(new Date(year, 10, 11)), name: "Indep. Cartagena" }
  ];
  const dict = {};
  holidays.forEach(h => {
    dict[`${h.date.getFullYear()}-${String(h.date.getMonth() + 1).padStart(2,'0')}-${String(h.date.getDate()).padStart(2,'0')}`] = h.name;
  });
  return dict;
}

// --- Indigenous Calendar (Nasa) Engine ---
function getIndigenousCalendar(year) {
  const dict = {};
  const addSingle = (m, d, text) => {
    dict[`${year}-${String(m).padStart(2,'0')}-${String(d).padStart(2,'0')}`] = text;
  };

  addSingle(3, 21, "Ipx Fxizenx, Ritual al fuego y a la piedra");
  addSingle(6, 21, "Sek buy, Ritual al sol y viento");
  addSingle(9, 21, "Saakhelu, ritual de la semilla y el agua");
  addSingle(12, 21, "Khūçx Wala A´te, Ritual de la tierra y el maíz");

  return dict;
}

let currentMonth = new Date().getMonth();
let currentYear = new Date().getFullYear();

// ====================================
// CUSTOM DATE PICKER COMPONENT
// ====================================
const MONTH_NAMES = ["Enero","Febrero","Marzo","Abril","Mayo","Junio","Julio","Agosto","Septiembre","Octubre","Noviembre","Diciembre"];

export function createDatePickerHTML(inputId, defaultValue = '') {
  const displayDate = defaultValue
    ? (() => { const [y,m,d] = defaultValue.split('-'); return `${d}/${MONTH_NAMES[parseInt(m)-1].substring(0,3)}/${y}`; })()
    : 'dd/mmm/aaaa';
  return `
    <div class="dp-wrapper" id="dp-wrapper-${inputId}" style="position:relative;">
      <input type="hidden" id="${inputId}" value="${defaultValue}">
      <div class="dp-trigger" id="dp-trigger-${inputId}"
        style="display:flex;align-items:center;gap:4px;padding:0.45rem 0.6rem;
               background:var(--bg-secondary);border:1px solid var(--border-color);
               border-radius:8px;cursor:pointer;transition:border-color 0.2s;
               color:${defaultValue ? 'var(--text-primary)' : 'var(--text-secondary)'};
               font-size:0.75rem;white-space:nowrap;overflow:hidden;width:100%;">
        <span style="flex-shrink:0;font-size:0.7rem;">📅</span>
        <span class="dp-display" id="dp-display-${inputId}" style="overflow:hidden;text-overflow:ellipsis;flex:1;">${displayDate}</span>
        <span style="flex-shrink:0;font-size:0.6rem;opacity:0.5;">▾</span>
      </div>
      <div class="dp-calendar" id="dp-cal-${inputId}"
        style="display:none;position:absolute;top:calc(100% + 4px);left:0;
               background:var(--bg-primary);border:1px solid rgba(249,115,22,0.35);
               border-radius:10px;padding:0.4rem;z-index:1000;
               box-shadow:0 12px 24px rgba(0,0,0,0.25),0 0 10px rgba(249,115,22,0.1);
               backdrop-filter:blur(20px);width:175px;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:0.35rem;">
          <button class="dp-prev" type="button"
            style="background:var(--accent-soft);color:var(--accent-color);border:none;
                   border-radius:5px;padding:1px 6px;cursor:pointer;font-size:0.85rem;line-height:1.4;">&#8249;</button>
          <span class="dp-month-label" style="font-weight:700;font-size:0.7rem;"></span>
          <button class="dp-next" type="button"
            style="background:var(--accent-soft);color:var(--accent-color);border:none;
                   border-radius:5px;padding:1px 6px;cursor:pointer;font-size:0.85rem;line-height:1.4;">&#8250;</button>
        </div>
        <div class="dp-grid" style="display:grid;grid-template-columns:repeat(7,1fr);gap:1px;text-align:center;">
        </div>
      </div>
    </div>`;
}

export function initDatePicker(inputId) {
  const wrapper  = document.getElementById(`dp-wrapper-${inputId}`);
  if (!wrapper) return;

  const hiddenInput = document.getElementById(inputId);
  const trigger     = document.getElementById(`dp-trigger-${inputId}`);
  const display     = document.getElementById(`dp-display-${inputId}`);
  const cal         = document.getElementById(`dp-cal-${inputId}`);
  const grid        = cal.querySelector('.dp-grid');
  const monthLabel  = cal.querySelector('.dp-month-label');

  let dpMonth = new Date().getMonth();
  let dpYear  = new Date().getFullYear();
  if (hiddenInput.value) {
    const [y,m] = hiddenInput.value.split('-');
    dpYear = parseInt(y); dpMonth = parseInt(m) - 1;
  }

  function renderDPGrid() {
    monthLabel.textContent = `${MONTH_NAMES[dpMonth]} ${dpYear}`;
    const days  = new Date(dpYear, dpMonth + 1, 0).getDate();
    const first = new Date(dpYear, dpMonth, 1).getDay();
    const offset = first === 0 ? 6 : first - 1;
    const dayHeaders = ['L','M','X','J','V','S','D'];
    const today = new Date();
    let html = dayHeaders.map(d =>
      `<div style="font-size:0.6rem;font-weight:700;color:var(--text-secondary);padding-bottom:1px;">${d}</div>`
    ).join('');
    html += Array(offset).fill('<div></div>').join('');
    for (let d = 1; d <= days; d++) {
      const dateStr = `${dpYear}-${String(dpMonth+1).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
      const isToday = d===today.getDate()&&dpMonth===today.getMonth()&&dpYear===today.getFullYear();
      const isSelected = hiddenInput.value === dateStr;
      html += `<div class="dp-day" data-date="${dateStr}"
        style="padding:2px 0;border-radius:4px;cursor:pointer;font-size:0.68rem;
               font-weight:${isToday?'800':'400'};
               background:${isSelected?'var(--accent-color)':isToday?'var(--accent-soft)':'transparent'};
               color:${isSelected?'white':isToday?'var(--accent-color)':'var(--text-primary)'};
               border:1px solid ${isSelected?'var(--accent-color)':isToday?'var(--accent-color)':'transparent'};
               transition:all 0.1s;line-height:1.6;">${d}</div>`;
    }
    grid.innerHTML = html;
    grid.querySelectorAll('.dp-day').forEach(el => {
      el.onmouseenter = () => { if (el.dataset.date!==hiddenInput.value) el.style.background='var(--accent-soft)'; };
      el.onmouseleave = () => { if (el.dataset.date!==hiddenInput.value) el.style.background='transparent'; };
      el.onclick = () => {
        const [y,m,d2] = el.dataset.date.split('-');
        hiddenInput.value = el.dataset.date;
        display.textContent = `${d2} de ${MONTH_NAMES[parseInt(m)-1]} de ${y}`;
        display.style.color = 'var(--text-primary)';
        trigger.style.borderColor = 'var(--accent-color)';
        cal.style.display = 'none';
        renderDPGrid(); // refresh to highlight selected
      };
    });
  }

  cal.querySelector('.dp-prev').onclick = () => { dpMonth--; if(dpMonth<0){dpMonth=11;dpYear--;} renderDPGrid(); };
  cal.querySelector('.dp-next').onclick = () => { dpMonth++; if(dpMonth>11){dpMonth=0;dpYear++;} renderDPGrid(); };

  trigger.onclick = (e) => {
    e.stopPropagation();
    const isOpen = cal.style.display !== 'none';
    cal.style.display = isOpen ? 'none' : 'block';
    if (!isOpen) renderDPGrid();
  };

  trigger.onmouseenter = () => { trigger.style.borderColor = 'var(--accent-color)'; };
  trigger.onmouseleave = () => { if (cal.style.display==='none') trigger.style.borderColor='var(--border-color)'; };

  document.addEventListener('click', (e) => {
    if (!wrapper.contains(e.target)) cal.style.display = 'none';
  }, { once: false });
}

export function renderCalendar(container) {
  const monthNames = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"];
  
  const renderEvents = () => {
    const listHtml = state.data.events
      .filter(ev => {
        const evDate = new Date(ev.date);
        return evDate.getUTCMonth() === currentMonth && evDate.getUTCFullYear() === currentYear;
      })
      .map(ev => `
        <div class="event-card-drag" 
             draggable="true" 
             data-id="${ev.id}"
             style="display: flex; gap: 1rem; align-items: start; margin-bottom: 1rem; border-left: 4px solid ${ev.color || 'var(--accent-color)'}; padding: 0.75rem; background: var(--bg-secondary); border-radius: 0 12px 12px 0; position: relative; cursor: grab; transition: all 0.2s;">
          
          <div style="background: var(--accent-soft); color: var(--accent-color); padding: 0.4rem; border-radius: 8px; font-weight: 700; text-align: center; min-width: 42px;">
            <p style="font-size: 0.6rem; opacity: 0.7;">${monthNames[currentMonth].substring(0,3).toUpperCase()}</p>
            <p style="font-size: 1rem;">${new Date(ev.date).getUTCDate()}</p>
          </div>

          <div style="flex: 1; padding-right: 2.5rem;">
            <p style="font-weight: 700; font-size: 0.9rem; margin-bottom: 0.2rem;">${ev.title}</p>
            <p style="font-size: 0.75rem; color: var(--accent-color); font-weight: 600; margin-bottom: 0.2rem;">${ev.time}</p>
            ${ev.description ? `<p style="font-size: 0.8rem; color: var(--text-secondary); line-height: 1.3; overflow: hidden; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical;">${ev.description}</p>` : ''}
          </div>

          <div class="event-mgmt-actions" style="position: absolute; right: 10px; top: 10px; display: flex; flex-direction: column; gap: 0.5rem; opacity: 0; transition: opacity 0.2s;">
            <button class="edit-event-btn" data-id="${ev.id}" style="background: var(--accent-soft); color: var(--accent-color); border: none; border-radius: 6px; padding: 4px; cursor: pointer;">
              <i data-lucide="edit-2" size="12"></i>
            </button>
            <button class="delete-event-btn" data-id="${ev.id}" style="background: #fee2e2; color: #ef4444; border: none; border-radius: 6px; padding: 4px; cursor: pointer;">
              <i data-lucide="trash-2" size="12"></i>
            </button>
          </div>
        </div>
      `).join('');

    return listHtml || '<p style="font-size: 0.85rem; color: var(--text-secondary); text-align: center; padding: 2rem 0;">No hay eventos para este mes.</p>';
  };

  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
  const firstDay = new Date(currentYear, currentMonth, 1).getDay();
  const colHolidays = getColombianHolidays(currentYear);
  const indCalendar = getIndigenousCalendar(currentYear);

  const html = `
    <header class="section-header" style="margin-bottom: 2rem; display: flex; justify-content: space-between; align-items: center;">
      <div>
        <h1 class="section-title"><i data-lucide="calendar"></i> Calendario</h1>
        <p style="color: var(--text-secondary);">Arrastra eventos para moverlos de fecha.</p>
      </div>
      <div id="real-time-clock" style="font-size: 2rem; font-weight: 700; font-family: 'Outfit', sans-serif; color: var(--accent-color); letter-spacing: -1px;">
        00:00:00
      </div>
    </header>

    <div style="display: grid; grid-template-columns: 1.8fr 1.2fr; gap: 2rem;">
      <div class="glass" style="padding: 2rem;">
        <div style="display: flex; justify-content: space-between; margin-bottom: 2rem; align-items: center;">
          <h2 style="font-size: 1.4rem; font-weight: 800;">${monthNames[currentMonth]} <span style="color: var(--accent-color); opacity: 0.5;">${currentYear}</span></h2>
          <div style="display: flex; gap: 0.5rem;">
            <button class="btn btn-secondary" id="prev-month" style="padding: 0.5rem; border-radius: 50%;"><i data-lucide="chevron-left"></i></button>
            <button class="btn btn-secondary" id="next-month" style="padding: 0.5rem; border-radius: 50%;"><i data-lucide="chevron-right"></i></button>
          </div>
        </div>

        <div style="display: grid; grid-template-columns: repeat(7, 1fr); gap: 0.5rem; text-align: center;">
          ${['LUN', 'MAR', 'MIE', 'JUE', 'VIE', 'SAB', 'DOM'].map(day => `
            <div style="font-weight: 700; color: var(--text-secondary); font-size: 0.75rem; padding-bottom: 1rem; opacity: 0.6;">${day}</div>
          `).join('')}

          ${Array(firstDay === 0 ? 6 : firstDay - 1).fill('').map(() => `<div></div>`).join('')}
          
          ${Array.from({ length: daysInMonth }, (_, i) => {
            const day = i + 1;
            const isToday = day === new Date().getDate() && currentMonth === new Date().getMonth() && currentYear === new Date().getFullYear();
            const dateStr = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
            const holidayName = colHolidays[dateStr];
            const indName = indCalendar[dateStr];
            
            const dfColor = isToday ? 'var(--accent-color)' : 'transparent';
            
            const barsHtml = [];
            if (indName) barsHtml.push(`<div style="height: 4px; flex: 1; background: #10b981; border-top-left-radius: 4px; border-top-right-radius: 4px; margin: 0 1px;"></div>`);
            if (holidayName) barsHtml.push(`<div style="height: 4px; flex: 1; background: #ef4444; border-top-left-radius: 4px; border-top-right-radius: 4px; margin: 0 1px;"></div>`);
            
            const bottomBarContainer = barsHtml.length > 0 ? `<div style="position: absolute; bottom: 0; left: 10px; right: 10px; display: flex; opacity: 0.85;">${barsHtml.join('')}</div>` : '';

            const dayEvents = state.data.events.filter(ev => {
              const d = new Date(ev.date);
              return d.getUTCDate() === day && d.getUTCMonth() === currentMonth && d.getUTCFullYear() === currentYear;
            });

            // Reconstruye el Tooltip HTML super avanzado
            const blockTitleHTML = [
              holidayName ? `<strong style="color:#ef4444; font-size:0.65rem; text-transform:uppercase; letter-spacing:1px;">Festivo</strong><br/><span style="font-size:0.85rem;">${holidayName}</span>` : '', 
              indName ? `<strong style="color:#10b981; font-size:0.65rem; text-transform:uppercase; letter-spacing:1px;">Cultural</strong><br/><span style="font-size:0.85rem;">${indName}</span>` : ''
            ].filter(Boolean).join('<hr style="border:none; border-top:1px solid rgba(255,255,255,0.1); margin:0.5rem 0;" />');

            return `
              <div class="calendar-day drop-zone ${blockTitleHTML ? 'has-custom-tooltip' : ''}" 
                data-tooltip-html="${blockTitleHTML.replace(/"/g, '&quot;')}"
                data-date="${dateStr}"
                style="
                  height: 75px; flex-direction: column; align-items: center; justify-content: flex-start;
                  padding-top: 0.75rem; border-radius: 12px; cursor: pointer;
                  background: ${isToday ? 'var(--accent-soft)' : 'transparent'};
                  border: 1px solid ${dfColor};
                  transition: all 0.2s; position: relative; display: flex; overflow: hidden;
              ">
                <div style="display: flex; align-items: start; justify-content: center; position: relative; width: 100%; z-index: 1;">
                  <span style="font-weight: ${isToday ? '800' : '600'}; color: ${isToday ? 'var(--accent-color)' : 'var(--text-primary)'}; font-size: 1rem;">${day}</span>
                </div>
                
                <div style="display: flex; flex-wrap: wrap; justify-content: center; gap: 3px; width: 80%; margin-top: auto; margin-bottom: 8px; z-index: 1;">
                  ${dayEvents.map(ev => `
                    <div style="width: 8px; height: 8px; background: ${ev.color || 'var(--accent-color)'}; border-radius: 50%; box-shadow: 0 0 5px ${ev.color}44; position:relative;"></div>
                  `).join('')}
                </div>
                
                ${bottomBarContainer}
              </div>
            `;
          }).join('')}
        </div>
      </div>

      <div style="display: flex; flex-direction: column; gap: 1.5rem;">
        <button id="add-event-btn" class="btn btn-primary" style="width: 100%; justify-content: center; padding: 1.2rem; font-size: 1rem;">
          <i data-lucide="plus-circle"></i> Nueva Tarea de Mes
        </button>
        
        <button id="export-pdf-btn" class="btn btn-secondary" style="width: 100%; justify-content: center; padding: 1rem; font-size: 0.9rem; border: 1px solid var(--accent-color); color: var(--accent-color); margin-top: -0.75rem;">
          <i data-lucide="download"></i> Exportar Agenda PDF
        </button>

        <div class="glass" style="padding: 1.5rem; flex: 1; overflow-y: auto;">
          <h3 style="font-size: 1.1rem; margin-bottom: 1.5rem; display: flex; align-items: center; gap: 0.5rem;">
            <i data-lucide="list-todo" size="20" style="color: var(--accent-color);"></i> Agenda Mensual
          </h3>
          <div id="event-list" style="position: relative;">${renderEvents()}</div>
        </div>
      </div>
    </div>
  `;
  container.innerHTML = html;

  // --- Styles for Hover Actions ---
  const styleEl = document.createElement('style');
  styleEl.innerHTML = `
    .event-card-drag:hover .event-mgmt-actions { opacity: 1 !important; }
    .event-card-drag:active { cursor: grabbing; box-shadow: 0 10px 20px rgba(0,0,0,0.1); transform: scale(1.02); }
    .drop-zone.drag-over { background: var(--accent-soft) !important; border: 2px dashed var(--accent-color) !important; transform: scale(1.05); z-index: 10; }
    .calendar-day:hover { 
      background: rgba(255, 255, 255, 0.05) !important; 
      backdrop-filter: blur(15px) saturate(150%) !important; 
      -webkit-backdrop-filter: blur(15px) saturate(150%) !important;
      transform: translateY(-6px) scale(1.06); 
      box-shadow: 
        0 12px 25px rgba(0, 0, 0, 0.1), 
        inset 0 0 0 1px rgba(255, 255, 255, 0.1),
        0 0 18px 2px rgba(249, 115, 22, 0.35); /* Orange Diffusion */
      border: 1px solid #f97316 !important; /* Orange Border */
      z-index: 10;
    }
    .calendar-day {
      position: relative;
      overflow: hidden;
      transition: all 0.5s cubic-bezier(0.2, 1, 0.1, 1) !important;
    }
    .calendar-day::after {
      content: "";
      position: absolute;
      top: -100%;
      left: -100%;
      width: 60%;
      height: 200%;
      background: linear-gradient(
        to right,
        transparent,
        rgba(255, 255, 255, 0.1),
        transparent
      );
      transform: skewX(-25deg);
      transition: 0.8s;
      pointer-events: none;
    }
    .calendar-day:hover::after {
      top: 0;
      left: 150%;
    }
  `;
  document.head.appendChild(styleEl);

  // --- Dynamic Global Tooltip System ---
  let globalTooltip = document.getElementById('global-tooltip');
  if (!globalTooltip) {
    globalTooltip = document.createElement('div');
    globalTooltip.id = 'global-tooltip';
    globalTooltip.style.position = 'fixed';
    globalTooltip.style.pointerEvents = 'none';
    globalTooltip.style.background = 'rgba(15, 23, 42, 0.85)';
    globalTooltip.style.backdropFilter = 'blur(10px)';
    globalTooltip.style.color = '#f8fafc';
    globalTooltip.style.padding = '0.7rem 1.2rem';
    globalTooltip.style.borderRadius = '10px';
    globalTooltip.style.fontFamily = "'Inter', sans-serif";
    globalTooltip.style.textAlign = 'center';
    globalTooltip.style.lineHeight = '1.3';
    globalTooltip.style.boxShadow = '0 10px 25px rgba(0,0,0,0.3)';
    globalTooltip.style.border = '1px solid rgba(255,255,255,0.1)';
    globalTooltip.style.zIndex = '9999';
    globalTooltip.style.opacity = '0';
    globalTooltip.style.transform = 'translateY(10px)';
    globalTooltip.style.transition = 'opacity 0.2s, transform 0.2s';
    document.body.appendChild(globalTooltip);
  }

  container.querySelectorAll('.has-custom-tooltip').forEach(cell => {
    cell.onmouseenter = (e) => {
      const html = cell.getAttribute('data-tooltip-html');
      if (!html) return;
      globalTooltip.innerHTML = html;
      globalTooltip.style.opacity = '1';
      globalTooltip.style.transform = 'translateY(0)';
      
      const rect = cell.getBoundingClientRect();
      const tooltipRect = globalTooltip.getBoundingClientRect();
      
      let left = rect.left + (rect.width / 2) - (tooltipRect.width / 2);
      let top = rect.top - tooltipRect.height - 10;
      
      globalTooltip.style.left = left + 'px';
      globalTooltip.style.top = top + 'px';
    };
    cell.onmouseleave = () => {
      globalTooltip.style.opacity = '0';
      globalTooltip.style.transform = 'translateY(10px)';
    };
  });

  // --- Click to view details ---
  container.querySelectorAll('.calendar-day').forEach(dayCell => {
    dayCell.onclick = () => {
      const dateStr = dayCell.getAttribute('data-date');
      const day = new Date(dateStr).getUTCDate();
      const dayEvents = state.data.events.filter(ev => {
        const d = new Date(ev.date);
        return d.getUTCDate() === day && d.getUTCMonth() === currentMonth && d.getUTCFullYear() === currentYear;
      });

      if (dayEvents.length > 0) {
        const eventsHtml = `
          <div style="display: flex; flex-direction: column; gap: 1.5rem; max-width: 500px;">
            <p style="color: var(--text-secondary); margin-bottom: 0.5rem; border-bottom: 1px solid var(--border-color); padding-bottom: 0.5rem;">
              <i data-lucide="calendar-days"></i> Actividades para el <strong>${day} de ${monthNames[currentMonth]}</strong>
            </p>
            ${dayEvents.map(ev => `
              <div class="glass" style="padding: 1.25rem; border-left: 6px solid ${ev.color || 'var(--accent-color)'};">
                <div style="display: flex; justify-content: space-between; align-items: start; margin-bottom: 0.75rem;">
                  <h4 style="font-size: 1.1rem; font-weight: 800; color: var(--text-primary);">${ev.title}</h4>
                  <span style="background: var(--accent-soft); color: var(--accent-color); padding: 4px 10px; border-radius: 20px; font-size: 0.75rem; font-weight: 700;">${ev.time}</span>
                </div>
                <p style="font-size: 0.95rem; line-height: 1.6; color: var(--text-secondary); background: rgba(0,0,0,0.02); padding: 1rem; border-radius: 8px;">
                  ${ev.description || '<span style="opacity: 0.5; font-style: italic;">Sin descripción detallada</span>'}
                </p>
              </div>
            `).join('')}
          </div>
        `;
        showModal('Detalles del Día', eventsHtml, () => true);
        if (window.lucide) window.lucide.createIcons();
      } else {
        showToast('No hay tareas programadas para este día.', 'info');
      }
    };
  });

  // --- PDF Export Logic ---

  const generatePDF = (period) => {
    const now = new Date();
    let eventsToExport = [];
    let title = "";

    if (period === 'month') {
      title = `Reporte Mensual - ${monthNames[currentMonth]} ${currentYear}`;
      eventsToExport = state.data.events.filter(ev => {
        const d = new Date(ev.date);
        return d.getUTCMonth() === currentMonth && d.getUTCFullYear() === currentYear;
      });
    } else {
      const day = now.getDay();
      const diff = now.getDate() - day + (day === 0 ? -6 : 1);
      const start = new Date(now.setDate(diff));
      start.setHours(0,0,0,0);
      const end = new Date(now.setDate(diff + 6));
      end.setHours(23,59,59,999);
      
      title = `Reporte Semanal - ${start.toLocaleDateString()} al ${end.toLocaleDateString()}`;
      eventsToExport = state.data.events.filter(ev => {
        const d = new Date(ev.date);
        return d >= start && d <= end;
      });
    }

    if (eventsToExport.length === 0) {
      showToast('No hay tareas en el periodo seleccionado', 'error');
      return;
    }

    eventsToExport.sort((a, b) => new Date(a.date) - new Date(b.date));

    const tempDiv = document.createElement('div');
    tempDiv.style.padding = '40px';
    tempDiv.style.fontFamily = "'Inter', sans-serif";
    tempDiv.style.color = '#333';
    tempDiv.style.background = '#fff';

    tempDiv.innerHTML = `
      <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 3px solid #4361ee; padding-bottom: 20px; margin-bottom: 30px;">
        <div>
          <h1 style="color: #4361ee; margin: 0; font-family: 'Outfit', sans-serif; font-size: 2.5rem;">MingaDigital</h1>
          <p style="font-size: 1rem; color: #666; margin-top: 5px;">Reporte Profesional de Actividades</p>
        </div>
        <div style="text-align: right;">
          <h2 style="margin: 0; font-size: 1.4rem; color: #1e293b;">${title}</h2>
          <p style="font-size: 0.9rem; color: #64748b;">Generado el: ${new Date().toLocaleString()}</p>
        </div>
      </div>

      <table style="width: 100%; border-collapse: collapse; margin-top: 20px;">
        <thead>
          <tr style="background: #f8fafc;">
            <th style="padding: 12px; border-bottom: 2px solid #cbd5e1; color: #1e293b; font-weight: 700; width: 10%; text-align: center;">Fecha</th>
            <th style="padding: 12px; border-bottom: 2px solid #cbd5e1; color: #1e293b; font-weight: 700; width: 18%; text-align: center;">Actividad</th>
            <th style="padding: 12px; border-bottom: 2px solid #cbd5e1; color: #1e293b; font-weight: 700; width: 68%; text-align: center;">Descripción</th>
            <th style="padding: 12px; border-bottom: 2px solid #cbd5e1; color: #1e293b; font-weight: 700; width: 4%; text-align: center;">Estado</th>
          </tr>
        </thead>
        <tbody>
          ${eventsToExport.map(ev => `
            <tr>
              <td style="padding: 15px; border-bottom: 1px solid #f1f5f9; font-size: 0.85rem; text-align: center;">
                <div style="font-weight: 700; color: #1e293b;">${new Date(ev.date).toLocaleDateString()}</div>
                <div style="font-size: 0.75rem; color: #64748b;">${ev.time}</div>
              </td>
              <td style="padding: 15px; border-bottom: 1px solid #f1f5f9;">
                <div style="display: flex; align-items: flex-start; gap: 8px;">
                  <div style="min-width: 8px; height: 8px; border-radius: 50%; background: ${ev.color || '#4361ee'}; margin-top: 5px;"></div>
                  <strong style="color: #1e293b; font-size: 0.85rem; line-height: 1.2;">${ev.title}</strong>
                </div>
              </td>
              <td style="padding: 15px; border-bottom: 1px solid #f1f5f9; font-size: 0.85rem; color: #475569; line-height: 1.5; text-align: justify;">
                ${ev.description || '<span style="color: #cbd5e1;">-</span>'}
              </td>
              <td style="padding: 15px; border-bottom: 1px solid #f1f5f9; font-size: 0.6rem; text-align: center;">
                <span style="display: inline-block; padding: 2px 4px; border-radius: 4px; background: #f0fdf4; color: #166534; font-weight: 800; border: 1px solid #bbf7d0; writing-mode: vertical-rl; text-orientation: sideways; font-size: 0.5rem; letter-spacing: 1px;">PROGRAMADO</span>
              </td>
            </tr>
          `).join('')}
        </tbody>
      </table>

      <div style="margin-top: 30px; padding: 10px; border-top: 1px solid #f1f5f9; font-size: 0.6rem; color: #cbd5e1; text-align: center; font-style: italic;">
        <p style="margin-bottom: 2px;">Este documento es un reporte oficial generado por Agenda Inteligente MingaDigital.</p>
        <p>&copy; ${currentYear} MingaDigital - Innovación en Productividad</p>
      </div>
    `;

    const filename = `${title.replace(/\s+/g, '_')}.pdf`;
    const opt = {
      margin: 10,
      filename: filename,
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: { scale: 2, useCORS: true },
      jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
    };

    showToast('Generando archivo PDF...', 'success');

    // Generate blob for sharing and then save
    const worker = html2pdf().from(tempDiv).set(opt);
    
    worker.toPdf().output('blob').then((blob) => {
      const file = new File([blob], filename, { type: 'application/pdf' });
      worker.save(); // Also trigger physical download
      showToast('PDF descargado con éxito');
      showShareModal(title, file);
    });
  };

  const showShareModal = (reportTitle, pdfFile) => {
    const canShareFiles = navigator.canShare && navigator.canShare({ files: [pdfFile] });

    const modalHtml = `
      <div style="text-align: center; padding: 0.5rem;">
        <div style="width: 70px; height: 70px; background: #dcfce7; color: #16a34a; border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 1.5rem; animation: pulse-green 2s infinite;">
          <i data-lucide="message-circle" size="32"></i>
        </div>
        
        <h3 style="margin-bottom: 0.5rem; font-size: 1.4rem;">Enviar a WhatsApp</h3>
        <p style="color: var(--text-secondary); margin-bottom: 2rem; font-size: 0.95rem; line-height: 1.5;">
          El reporte <strong>${pdfFile.name}</strong> está listo para ser enviado.
        </p>

        <div style="display: flex; flex-direction: column; gap: 1rem;">
          <button class="btn btn-primary" id="share-wa-direct" style="background: #25d366; border: none; padding: 1.25rem; font-size: 1.1rem; justify-content: center; box-shadow: 0 10px 20px rgba(37, 211, 102, 0.2);">
            <i data-lucide="external-link" size="20"></i> Descargar y Abrir WhatsApp
          </button>

          ${canShareFiles ? `
            <button class="btn btn-secondary" id="share-direct" style="padding: 1rem; border-color: var(--accent-color); color: var(--accent-color);">
              <i data-lucide="share-2" size="18"></i> Compartir como Archivo Directo
            </button>
          ` : ''}

          <button class="btn btn-secondary" id="share-email" style="padding: 0.75rem; font-size: 0.85rem; border: none; color: var(--text-secondary);">
            <i data-lucide="mail" size="16"></i> O enviar por Email
          </button>

          <div class="glass" style="margin-top: 1rem; padding: 1.25rem; text-align: left; background: rgba(37, 211, 102, 0.05); border: 1px dashed #25d366;">
            <p style="font-weight: 700; margin-bottom: 0.75rem; color: #16a34a; display: flex; align-items: center; gap: 0.5rem;">
              <i data-lucide="help-circle" size="16"></i> ¿Cómo enviar el archivo?
            </p>
            <ol style="margin: 0; padding-left: 1.25rem; font-size: 0.85rem; color: var(--text-secondary); line-height: 1.6;">
              <li>Al pulsar el botón verde, el PDF se descargará automáticamente.</li>
              <li>En el chat de WhatsApp que se abrirá, pulsa el icono del <strong>Clip 📎 (Adjuntar)</strong>.</li>
              <li>Selecciona <strong>Documento</strong> y elige el archivo <strong>${pdfFile.name}</strong> de tus Descargas.</li>
            </ol>
          </div>
        </div>

        <style>
          @keyframes pulse-green {
            0% { transform: scale(1); box-shadow: 0 0 0 0 rgba(37, 211, 102, 0.4); }
            70% { transform: scale(1.05); box-shadow: 0 0 0 15px rgba(37, 211, 102, 0); }
            100% { transform: scale(1); box-shadow: 0 0 0 0 rgba(37, 211, 102, 0); }
          }
        </style>
      </div>
    `;

    showModal('Reporte de Agenda', modalHtml, () => true);
    if (window.lucide) window.lucide.createIcons();

    document.getElementById('share-wa-direct').onclick = () => {
      // Small delay to ensure download starts before window opens
      const text = encodeURIComponent(`Hola, te comparto mi reporte de actividades: *${reportTitle}*. Ya tengo el archivo descargado para adjuntarlo aquí. (Enviado desde MingaDigital)`);
      window.open(`https://wa.me/?text=${text}`, '_blank');
      showToast('Abriendo WhatsApp y preparando archivo...', 'success');
    };

    if (document.getElementById('share-direct')) {
      document.getElementById('share-direct').onclick = () => {
        navigator.share({
          files: [pdfFile],
          title: reportTitle,
          text: `Adjunto mi reporte de Agenda MingaDigital: ${reportTitle}`
        }).catch(err => {
          showToast('Función no disponible en este navegador. Usa el botón de WhatsApp.', 'info');
        });
      };
    }

    document.getElementById('share-email').onclick = () => {
      const recipient = 'mingadigital2024@gmail.com';
      const subject = encodeURIComponent(`📦 Reporte de Agenda: ${reportTitle}`);
      const body = encodeURIComponent(`Hola,\n\nTe envío el reporte adjunto de mi agenda (${reportTitle}).\n\nEnviado desde agenda inteligente de MingaDigital.`);
      window.open(`https://mail.google.com/mail/?view=cm&fs=1&to=${recipient}&su=${subject}&body=${body}`, '_blank');
    };
  };
  const handleExportPDF = () => {
    const modalHtml = `
      <p style="margin-bottom: 1.5rem; color: var(--text-secondary);">Selecciona el periodo que deseas exportar a PDF:</p>
      <div style="display: flex; flex-direction: column; gap: 1rem;">
        <button class="btn btn-primary" id="export-week" style="width: 100%; justify-content: center;">Semana Actual</button>
        <button class="btn btn-secondary" id="export-month" style="width: 100%; justify-content: center;">Mes Actual (${monthNames[currentMonth]})</button>
      </div>
    `;

    showModal('Exportar Agenda PDF', modalHtml, () => true);
    document.getElementById('export-week').onclick = () => generatePDF('week');
    document.getElementById('export-month').onclick = () => generatePDF('month');
  };

  // --- Handlers ---

  container.querySelector('#export-pdf-btn').onclick = handleExportPDF;

  container.querySelector('#prev-month').onclick = () => {
    currentMonth--;
    if (currentMonth < 0) { currentMonth = 11; currentYear--; }
    renderCalendar(container);
  };

  container.querySelector('#next-month').onclick = () => {
    currentMonth++;
    if (currentMonth > 11) { currentMonth = 0; currentYear++; }
    renderCalendar(container);
  };

  // Drag and Drop Logic
  container.querySelectorAll('.event-card-drag').forEach(card => {
    card.ondragstart = (e) => {
      e.dataTransfer.setData('text/plain', card.getAttribute('data-id'));
      card.style.opacity = '0.4';
    };
    card.ondragend = () => {
      card.style.opacity = '1';
    };
  });

  container.querySelectorAll('.drop-zone').forEach(zone => {
    zone.ondragover = (e) => {
      e.preventDefault();
      zone.classList.add('drag-over');
    };
    zone.ondragleave = () => {
      zone.classList.remove('drag-over');
    };
    zone.ondrop = (e) => {
      e.preventDefault();
      zone.classList.remove('drag-over');
      const id = e.dataTransfer.getData('text/plain');
      const newDate = zone.getAttribute('data-date');
      
      state.updateEvent(id, { date: newDate });
      renderCalendar(container);
      showToast('Tarea movida correctamente');
    };
  });

  // Edit / Delete Handlers
  container.querySelectorAll('.delete-event-btn').forEach(btn => {
    btn.onclick = (e) => {
      e.stopPropagation();
      const id = btn.getAttribute('data-id');
      // Using a simpler approach to avoid native confirm blocking
      state.deleteEvent(id);
      renderCalendar(container);
      showToast('Tarea eliminada del calendario', 'success');
    };
  });

  container.querySelectorAll('.edit-event-btn').forEach(btn => {
    btn.onclick = (e) => {
      e.stopPropagation();
      const id = btn.getAttribute('data-id');
      const ev = state.data.events.find(e => e.id === Number(id));
      
      const modalHtml = `
        <div class="form-group">
          <label class="form-label">Editar Actividad</label>
          <input type="text" id="edit-event-title" class="form-input" value="${ev.title}">
        </div>
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
          <div class="form-group">
            <label class="form-label">Fecha</label>
            ${createDatePickerHTML('edit-event-date', ev.date)}
          </div>
          <div class="form-group">
            <label class="form-label">Hora</label>
            <input type="text" id="edit-event-time" class="form-input" value="${ev.time}">
          </div>
        </div>
        <div class="form-group">
          <label class="form-label">Descripción</label>
          <textarea id="edit-event-desc" class="form-input" style="height: 80px;">${ev.description || ''}</textarea>
        </div>
        <div class="form-group">
          <label class="form-label">Color</label>
          <input type="color" id="edit-event-color" value="${ev.color || '#4361ee'}" style="width: 100%; height: 45px; border: none; border-radius: 12px; cursor: pointer;">
        </div>
      `;

      showModal('Editar Tarea', modalHtml, () => {
        const title = document.getElementById('edit-event-title').value;
        const date = document.getElementById('edit-event-date').value;
        const time = document.getElementById('edit-event-time').value;
        const description = document.getElementById('edit-event-desc').value;
        const color = document.getElementById('edit-event-color').value;

        if (!title || !date) return false;
        state.updateEvent(id, { title, date, time, description, color });
        renderCalendar(container);
        showToast('Tarea actualizada correctamente');
        return true;
      });
      // Initialize custom date picker after modal is in DOM
      setTimeout(() => initDatePicker('edit-event-date'), 10);
      if (window.lucide) window.lucide.createIcons();
    };
  });

  // Add Event Form
  container.querySelector('#add-event-btn').onclick = () => {
    const modalHtml = `
      <div class="form-group">
        <label class="form-label">¿Qué actividad tienes?</label>
        <input type="text" id="event-title" class="form-input" placeholder="Ej: Reunión con Clientes">
      </div>
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
        <div class="form-group">
          <label class="form-label">Fecha</label>
          ${createDatePickerHTML('event-date')}
        </div>
        <div class="form-group">
          <label class="form-label">Hora</label>
          <input type="text" id="event-time" class="form-input" placeholder="10:00 AM">
        </div>
      </div>
      <div class="form-group">
        <label class="form-label">Descripción o Detalles</label>
        <textarea id="event-desc" class="form-input" style="height: 80px;" placeholder="Detalles de la reunión..."></textarea>
      </div>
      <div class="form-group">
        <label class="form-label">Color de Identificación</label>
        <input type="color" id="event-color" value="#4361ee" style="width: 100%; height: 45px; border: none; border-radius: 12px; cursor: pointer; padding: 5px; background: var(--bg-secondary);">
      </div>
    `;

    showModal('Agendar Nueva Actividad', modalHtml, () => {
      const title = document.getElementById('event-title').value;
      const date = document.getElementById('event-date').value;
      const time = document.getElementById('event-time').value;
      const description = document.getElementById('event-desc').value;
      const color = document.getElementById('event-color').value;

      if (!title || !date) {
        showToast('Faltan datos obligatorios', 'error');
        return false;
      }

      state.addEvent({ title, date, time, description, color });
      renderCalendar(container);
      showToast('Tarea agregada con éxito');
      return true;
    });
    // Initialize the custom date picker after modal is in DOM
    setTimeout(() => initDatePicker('event-date'), 10);
    if (window.lucide) window.lucide.createIcons();
  };

  // Clock Ticker
  const updateClock = () => {
    const clockEl = document.getElementById('real-time-clock');
    if (clockEl) {
      clockEl.textContent = new Date().toLocaleTimeString('es-ES');
      requestAnimationFrame(updateClock);
    }
  };
  updateClock();

  if (window.lucide) window.lucide.createIcons();
}

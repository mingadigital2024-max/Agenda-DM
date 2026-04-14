import { state } from '../state';
import { showModal } from '../main';

export function renderStats(container) {
  const events = state.data.events || [];
  const now = new Date();
  const currentMonth = now.getMonth();
  const currentYear = now.getFullYear();
  const todayStr = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;

  // ── Month & Year Selectors ──────────────────────────────────────────
  const monthNames = ["Ene","Feb","Mar","Abr","May","Jun","Jul","Ago","Sep","Oct","Nov","Dic"];
  const fullMonthNames = ["Enero","Febrero","Marzo","Abril","Mayo","Junio","Julio","Agosto","Septiembre","Octubre","Noviembre","Diciembre"];

  // ── Events this month ───────────────────────────────────────────────
  const eventsThisMonth = events.filter(ev => {
    const d = new Date(ev.date);
    return d.getUTCMonth() === currentMonth && d.getUTCFullYear() === currentYear;
  });

  // Days elapsed in current month
  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
  const dayOfMonth = now.getDate();

  // Events per day this month (for bar chart)
  const eventsByDay = {};
  eventsThisMonth.forEach(ev => {
    const day = parseInt(ev.date.split('-')[2]);
    eventsByDay[day] = (eventsByDay[day] || 0) + 1;
  });

  // ── Past events (completed = date <= today) vs future ───────────────
  const pastEvents = events.filter(ev => ev.date <= todayStr);
  const totalEvents = events.length;

  // Cumplimiento: ratio of events in past days of current month vs total current month events
  const eventsBeforeToday = eventsThisMonth.filter(ev => ev.date <= todayStr).length;
  const eventsAfterToday  = eventsThisMonth.filter(ev => ev.date > todayStr).length;

  // Completion % = days elapsed / days in month  (calendar coverage)
  // weighted by whether there are events on those days
  let completionPct = 0;
  if (eventsThisMonth.length === 0) {
    completionPct = 0;
  } else {
    completionPct = Math.round((eventsBeforeToday / eventsThisMonth.length) * 100);
  }

  // ── Category breakdown ──────────────────────────────────────────────
  const categoryMap = {};
  events.forEach(ev => {
    const cat = ev.category || 'general';
    categoryMap[cat] = (categoryMap[cat] || 0) + 1;
  });
  const catTotal = events.length || 1;
  const categories = Object.entries(categoryMap)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4);

  const catColors = ['#f97316', '#3b82f6', '#10b981', '#f472b6', '#fbbf24'];
  const catLabels = { work: 'Trabajo', important: 'Importante', personal: 'Personal', study: 'Estudio', general: 'General' };

  // ── Monthly activity bars (last 6 months) ───────────────────────────
  const monthlyData = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(currentYear, currentMonth - i, 1);
    const m = d.getMonth();
    const y = d.getFullYear();
    const count = events.filter(ev => {
      const ed = new Date(ev.date);
      return ed.getUTCMonth() === m && ed.getUTCFullYear() === y;
    }).length;
    monthlyData.push({ label: monthNames[m], count });
  }
  const maxMonth = Math.max(...monthlyData.map(m => m.count), 1);

  // ── This week bar chart ──────────────────────────────────────────────
  const weekDays = ['LUN','MAR','MIE','JUE','VIE','SAB','DOM'];
  const startOfWeek = new Date(now);
  const dayOfWeek = now.getDay() === 0 ? 6 : now.getDay() - 1;
  startOfWeek.setDate(now.getDate() - dayOfWeek);

  const weekData = weekDays.map((label, i) => {
    const d = new Date(startOfWeek);
    d.setDate(startOfWeek.getDate() + i);
    const dStr = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
    const dayEvents = events.filter(ev => ev.date === dStr);
    const count = dayEvents.length;
    const isPast = dStr < todayStr;
    const isToday = dStr === todayStr;
    return { label, count, dStr, isPast, isToday, dayEvents };
  });
  const maxWeek = Math.max(...weekData.map(d => d.count), 1);

  // ── Pending / upcoming calculations ─────────────────────────────────
  const pendingWeekEvents = weekData
    .filter(d => !d.isPast || d.isToday)
    .flatMap(d => d.dayEvents.map(ev => ({ ...ev, _dayLabel: d.label, _isToday: d.isToday })));

  const todayEvents = weekData.find(d => d.isToday)?.dayEvents.map(ev => ({ ...ev, _isToday: true })) || [];
  const doneWeekEvents = weekData.filter(d => d.isPast && !d.isToday).flatMap(d => d.dayEvents.map(ev => ({ ...ev, _dayLabel: d.label })));
  const allWeekEvents = weekData.flatMap(d => d.dayEvents.map(ev => ({ ...ev, _dayLabel: d.label, _isToday: d.isToday })));

  const todayCount    = todayEvents.length;
  const pendingCount  = pendingWeekEvents.length;
  const totalWeek     = allWeekEvents.length;
  const doneWeek      = doneWeekEvents.length;
  const weekPct       = totalWeek > 0 ? Math.round((doneWeek / totalWeek) * 100) : 0;

  const catColorMap   = { work:'#f97316', important:'#ef4444', personal:'#3b82f6', study:'#10b981', general:'#94a3b8' };
  const catEmojiMap   = { work:'💼', important:'🔴', personal:'🏠', study:'📚', general:'📋' };

  const html = `
    <style>
      .stat-interactive { transition: all 0.3s ease; cursor: pointer; }
      .stat-interactive:hover { transform: translateY(-5px); box-shadow: 0 10px 25px rgba(249,115,22,0.2) !important; }
      .event-interactive { transition: all 0.2s ease; cursor: pointer; }
      .event-interactive:hover { transform: translateX(8px); background: var(--bg-primary) !important; box-shadow: 0 5px 15px rgba(0,0,0,0.1); }
    </style>

    <header class="section-header" style="margin-bottom: 1.5rem; display:flex; justify-content:space-between; align-items:center;">
      <div>
        <h1 class="section-title"><i data-lucide="bar-chart-3"></i> Estadísticas de Productividad</h1>
        <p style="color: var(--text-secondary);">Análisis basado en tus actividades del calendario — ${fullMonthNames[currentMonth]} ${currentYear}</p>
      </div>
      <div style="display:flex; gap:1rem;">
        <div style="background:var(--accent-soft);color:var(--accent-color);padding:0.5rem 1rem;border-radius:10px;font-size:0.85rem;font-weight:700;">
          ${totalEvents} actividades totales
        </div>
        <div style="background:rgba(16,185,129,0.1);color:#10b981;padding:0.5rem 1rem;border-radius:10px;font-size:0.85rem;font-weight:700;">
          ${eventsThisMonth.length} este mes
        </div>
      </div>
    </header>

    <!-- Quick Stats Bar -->
    <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:1rem;margin-bottom:1.5rem;">
      <div class="glass stat-interactive" id="stat-card-today" style="padding:1rem;text-align:center;border-left:3px solid var(--accent-color);">
        <p style="font-size:1.8rem;font-weight:800;color:var(--accent-color);line-height:1;">${todayCount}</p>
        <p style="font-size:0.75rem;color:var(--text-secondary);margin-top:4px;">📅 Hoy</p>
      </div>
      <div class="glass stat-interactive" id="stat-card-pending" style="padding:1rem;text-align:center;border-left:3px solid #f59e0b;">
        <p style="font-size:1.8rem;font-weight:800;color:#f59e0b;line-height:1;">${pendingCount}</p>
        <p style="font-size:0.75rem;color:var(--text-secondary);margin-top:4px;">⏳ Pendientes semana</p>
      </div>
      <div class="glass stat-interactive" id="stat-card-done" style="padding:1rem;text-align:center;border-left:3px solid #10b981;">
        <p style="font-size:1.8rem;font-weight:800;color:#10b981;line-height:1;">${doneWeek}</p>
        <p style="font-size:0.75rem;color:var(--text-secondary);margin-top:4px;">✅ Completados semana</p>
      </div>
      <div class="glass stat-interactive" id="stat-card-pct" style="padding:1rem;text-align:center;border-left:3px solid #3b82f6;">
        <p style="font-size:1.8rem;font-weight:800;color:#3b82f6;line-height:1;">${weekPct}%</p>
        <p style="font-size:0.75rem;color:var(--text-secondary);margin-top:4px;">🎯 Avance semanal</p>
      </div>
    </div>

    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 2rem; margin-bottom:2rem;">
      <!-- Cumplimiento General (REAL DATA) -->
      <div class="glass stat-interactive" onclick="window.location.hash='#calendar'" style="padding: 2rem; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center;">
        <h3 style="margin-bottom: 0.5rem;">Cumplimiento General</h3>
        <p style="font-size:0.78rem;color:var(--text-secondary);margin-bottom:1.5rem;">Actividades agendadas completadas este mes</p>
        
        <div style="width: 180px; height: 180px; border-radius: 50%;
          background: conic-gradient(var(--accent-color) ${completionPct}%, var(--bg-secondary) 0);
          display: flex; align-items: center; justify-content: center; position: relative;
          box-shadow: 0 0 20px rgba(249,115,22,0.15);">
          <div style="width: 148px; height: 148px; background: var(--bg-primary); border-radius: 50%;
            display: flex; flex-direction: column; align-items: center; justify-content: center;">
            <p style="font-size: 2.4rem; font-weight: 800; color: var(--accent-color); line-height:1;">${completionPct}%</p>
            <p style="font-size: 0.72rem; color: var(--text-secondary); margin-top:4px;">
              ${eventsBeforeToday} de ${eventsThisMonth.length} eventos
            </p>
          </div>
        </div>

        <div style="margin-top: 1.5rem; display: flex; gap: 1.5rem;">
          <div>
            <p style="font-weight: 700; color: #10b981;">${eventsBeforeToday}</p>
            <p style="font-size: 0.72rem; color: var(--text-secondary);">Completados</p>
          </div>
          <div style="width: 1px; background: var(--border-color);"></div>
          <div>
            <p style="font-weight: 700; color: var(--accent-color);">${eventsAfterToday}</p>
            <p style="font-size: 0.72rem; color: var(--text-secondary);">Pendientes</p>
          </div>
          <div style="width: 1px; background: var(--border-color);"></div>
          <div>
            <p style="font-weight: 700;">${dayOfMonth}/${daysInMonth}</p>
            <p style="font-size: 0.72rem; color: var(--text-secondary);">Días del mes</p>
          </div>
        </div>
      </div>

      <!-- Distribución por Categorías (REAL DATA) -->
      <div style="display: flex; flex-direction: column; gap: 1.5rem;">
        <div class="glass" style="padding: 1.5rem;">
          <h3 style="font-size: 1rem; margin-bottom: 1.5rem;">Distribución por Categorías</h3>
          ${categories.length === 0
            ? `<p style="color:var(--text-secondary);font-size:0.85rem;text-align:center;padding:1rem 0;">Sin actividades aún.</p>`
            : categories.map(([cat, count], i) => {
                const pct = Math.round((count / catTotal) * 100);
                return `
                  <div style="margin-bottom:1rem;">
                    <div style="display: flex; justify-content: space-between; font-size: 0.85rem; margin-bottom: 0.5rem;">
                      <span>${catLabels[cat] || cat}</span>
                      <span style="font-weight:700;">${pct}% <span style="color:var(--text-secondary);font-weight:400;">(${count})</span></span>
                    </div>
                    <div style="height: 7px; background: var(--bg-secondary); border-radius: 4px; overflow: hidden;">
                      <div style="width: ${pct}%; height: 100%; background: ${catColors[i % catColors.length]}; border-radius: 4px; transition:width 0.8s ease;"></div>
                    </div>
                  </div>`;
              }).join('')
          }
        </div>

        <div class="glass" style="padding: 1.5rem;">
          <h3 style="font-size: 1rem; margin-bottom: 1rem;">Actividad Esta Semana</h3>
          <div style="display: flex; justify-content: space-around; align-items: flex-end; height: 90px; gap:4px;">
            ${weekData.map(d => {
              const heightPct = Math.round((d.count / maxWeek) * 80) + 10;
              const opacity = d.isPast ? '1' : '0.35';
              const bg = d.count > 0 ? 'var(--accent-color)' : 'var(--bg-secondary)';
              return `
                <div style="display: flex; flex-direction: column; align-items: center; gap: 4px; flex:1;">
                  <div style="font-size:0.6rem;color:var(--accent-color);font-weight:700;">${d.count > 0 ? d.count : ''}</div>
                  <div style="width: 100%; max-width:28px; height: ${heightPct}px; background: ${bg};
                    border-radius: 4px; opacity: ${opacity}; transition:height 0.5s;"></div>
                  <p style="font-size: 0.62rem; color: var(--text-secondary);">${d.label}</p>
                </div>`;
            }).join('')}
          </div>
        </div>
      </div>
    </div>

    <!-- Actividad Mensual (últimos 6 meses) -->
    <div class="glass" style="padding: 1.5rem; margin-bottom:2rem;">
      <h3 style="font-size: 1rem; margin-bottom: 1.5rem;">📅 Actividad Mensual — Últimos 6 Meses</h3>
      <div style="display: flex; justify-content: space-around; align-items: flex-end; height: 120px; gap: 1rem;">
        ${monthlyData.map(m => {
          const barH = Math.max(Math.round((m.count / maxMonth) * 100), 8);
          return `
            <div style="display: flex; flex-direction: column; align-items: center; gap: 0.4rem; flex:1;">
              <span style="font-size:0.72rem;font-weight:700;color:var(--text-primary);">${m.count}</span>
              <div style="width:100%;max-width:40px;height:${barH}px;
                background: linear-gradient(to top, var(--accent-color), rgba(249,115,22,0.4));
                border-radius: 6px 6px 0 0; transition: height 0.6s ease;"></div>
              <p style="font-size: 0.72rem; color: var(--text-secondary);">${m.label}</p>
            </div>`;
        }).join('')}
      </div>
    </div>

    <!-- Próximas Actividades Esta Semana -->
    <div class="glass" style="padding: 1.5rem;">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:1.5rem;">
        <h3 style="font-size: 1rem;">⏰ Próximas Actividades — Esta Semana</h3>
        <span style="background:var(--accent-soft);color:var(--accent-color);padding:3px 10px;border-radius:20px;font-size:0.78rem;font-weight:700;">
          ${pendingWeekEvents.length} actividades
        </span>
      </div>
      ${pendingWeekEvents.length === 0
        ? `<div style="text-align:center;padding:2rem;color:var(--text-secondary);">
             <p style="font-size:2rem;">🎉</p>
             <p style="margin-top:0.5rem;">¡Semana libre! No tienes más actividades pendientes.</p>
           </div>`
        : `<div style="display:flex;flex-direction:column;gap:0.75rem;">
            ${pendingWeekEvents.map(ev => {
              const color = catColorMap[ev.category] || '#94a3b8';
              const emoji = catEmojiMap[ev.category] || '📋';
              const badge = ev._isToday
                ? `<span style="background:#ef4444;color:white;padding:2px 8px;border-radius:20px;font-size:0.65rem;font-weight:700;">HOY</span>`
                : `<span style="background:var(--accent-soft);color:var(--accent-color);padding:2px 8px;border-radius:20px;font-size:0.65rem;font-weight:700;">${ev._dayLabel}</span>`;
              return `
                <div class="event-interactive" onclick="window.location.hash='#calendar'" style="display:flex;align-items:center;gap:1rem;padding:0.85rem 1rem;
                  background:var(--bg-secondary);border-radius:12px;
                  border-left:3px solid ${color};">
                  <span style="font-size:1.2rem;flex-shrink:0;">${emoji}</span>
                  <div style="flex:1;min-width:0;">
                    <p style="font-weight:700;font-size:0.9rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${ev.title}</p>
                    <p style="font-size:0.75rem;color:var(--text-secondary);margin-top:2px;">${ev.time || 'Sin hora'}</p>
                  </div>
                  <div style="display:flex;align-items:center;gap:0.5rem;flex-shrink:0;">
                    ${badge}
                  </div>
                </div>`;
            }).join('')}
           </div>`
      }
    </div>
  `;

  container.innerHTML = html;

  // Render detail modals
  const renderModalEvents = (evs, emptyMsg) => {
    if (evs.length === 0) return `<div style="text-align:center;padding:2rem;color:var(--text-secondary);"><p>${emptyMsg}</p></div>`;
    return `<div style="display:flex;flex-direction:column;gap:0.75rem;max-height:60vh;overflow-y:auto;padding-right:10px;">` + evs.map(ev => {
      const color = catColorMap[ev.category] || '#94a3b8';
      const emoji = catEmojiMap[ev.category] || '📋';
      const label = ev._isToday ? 'HOY' : (ev._dayLabel || '');
      const badge = label ? `<span style="background:var(--accent-soft);color:var(--accent-color);padding:2px 8px;border-radius:20px;font-size:0.65rem;font-weight:700;">${label}</span>` : '';
      return `
        <div style="display:flex;align-items:center;gap:1rem;padding:0.75rem 1rem;background:var(--bg-secondary);border-radius:10px;border-left:3px solid ${color};">
          <span style="font-size:1.2rem;">${emoji}</span>
          <div style="flex:1;">
             <p style="font-weight:700;font-size:0.9rem;">${ev.title}</p>
             <p style="font-size:0.75rem;color:var(--text-secondary);margin-top:2px;">${ev.time || 'Todo el día'} • ${ev.date}</p>
          </div>
          ${badge}
        </div>
      `;
    }).join('') + `</div>`;
  };

  document.getElementById('stat-card-today').onclick = () => showModal('Actividades de Hoy', renderModalEvents(todayEvents, 'No hay actividades programadas para hoy.'));
  document.getElementById('stat-card-pending').onclick = () => showModal('Pendientes de la Semana', renderModalEvents(pendingWeekEvents, 'No hay actividades pendientes en la semana.'));
  document.getElementById('stat-card-done').onclick = () => showModal('Completados de la Semana', renderModalEvents(doneWeekEvents, 'Aún no has completado actividades esta semana.'));
  document.getElementById('stat-card-pct').onclick = () => showModal('Avance Semanal (Todas)', renderModalEvents(allWeekEvents, 'No hay actividades agendadas esta semana.'));

  if (window.lucide) window.lucide.createIcons();
}

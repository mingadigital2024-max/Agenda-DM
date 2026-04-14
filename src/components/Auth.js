import { state } from '../state';
import { showToast } from '../main';

export function renderAuth(container) {
  let isLogin = true;

  const renderAuthContent = () => {
    container.innerHTML = `
      <div class="auth-wrapper" style="position: fixed; top: 0; left: 0; right: 0; bottom: 0; display: flex; align-items: center; justify-content: center; background: radial-gradient(circle at center, #1e1e1e 0%, #000 100%); z-index: 2000;">
        <div class="glass" style="width: 100%; max-width: 400px; padding: 3rem; text-align: center; border: 1px solid rgba(249, 115, 22, 0.2); box-shadow: 0 0 50px rgba(249, 115, 22, 0.1);">
          <div style="background: var(--accent-soft); color: var(--accent-color); width: 64px; height: 64px; border-radius: 16px; display: flex; align-items: center; justify-content: center; margin: 0 auto 2rem;">
            <i data-lucide="shield-check" size="32"></i>
          </div>
          
          <h1 style="font-size: 1.8rem; margin-bottom: 0.5rem; font-weight: 800; color: white;">MingaDigital</h1>
          <p style="color: var(--text-secondary); margin-bottom: 2.5rem; font-size: 0.9rem;">${isLogin ? 'Inicia sesión para acceder a tu agenda' : 'Crea tu cuenta profesional hoy'}</p>
          
          <form id="auth-form" style="text-align: left; display: flex; flex-direction: column; gap: 1.5rem;">
            <div class="form-group">
              <label class="form-label" style="color: var(--text-secondary);">Usuario</label>
              <input type="text" id="username" class="form-input" placeholder="Tu alias" required style="background: rgba(255,255,255,0.05); border-color: rgba(255,255,255,0.1); color: white;">
            </div>
            
            <div class="form-group">
              <label class="form-label" style="color: var(--text-secondary);">Contraseña</label>
              <input type="password" id="password" class="form-input" placeholder="••••••••" required style="background: rgba(255,255,255,0.05); border-color: rgba(255,255,255,0.1); color: white;">
            </div>

            <button type="submit" class="btn btn-primary" style="width: 100%; justify-content: center; padding: 1rem; font-size: 1rem; margin-top: 1rem;">
              <i data-lucide="${isLogin ? 'log-in' : 'user-plus'}"></i> ${isLogin ? 'Ingresar al Portal' : 'Registrar Cuenta'}
            </button>
          </form>

          <p style="margin-top: 2rem; font-size: 0.85rem; color: var(--text-secondary);">
            ${isLogin ? '¿No tienes cuenta?' : '¿Ya tienes una cuenta?'} 
            <button id="toggle-auth" style="background: none; border: none; color: var(--accent-color); font-weight: 700; cursor: pointer; padding: 0 5px;">
              ${isLogin ? 'Regístrate aquí' : 'Inicia sesión'}
            </button>
          </p>
        </div>
      </div>
    `;

    if (window.lucide) window.lucide.createIcons();

    const form = container.querySelector('#auth-form');
    form.onsubmit = async (e) => {
      e.preventDefault();
      const username = form.username.value.trim();
      const password = form.password.value;

      try {
        if (isLogin) {
          state.login(username, password);
          showToast(`Bienvenido de nuevo, ${username}`);
        } else {
          state.register(username, password);
          showToast(`Cuenta creada: Hola ${username}`);
        }
        // Success: the state will notify main.js to re-render the app
        window.location.reload(); 
      } catch (err) {
        showToast(err.message, 'error');
      }
    };

    container.querySelector('#toggle-auth').onclick = () => {
      isLogin = !isLogin;
      renderAuthContent();
    };
  };

  renderAuthContent();
}

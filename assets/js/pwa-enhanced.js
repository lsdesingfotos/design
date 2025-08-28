// PWA Melhorado para LS DESIGN
class EnhancedPWA {
  constructor() {
    this.isStandalone = window.matchMedia('(display-mode: standalone)').matches;
    this.deferredPrompt = null;
    this.updateAvailable = false;
    this.startTime = Date.now();
    
    // Verificar se deve mostrar instalação
    this.shouldShowInstall = this.checkShouldShowInstall();
    
    this.init();
  }
  
  checkShouldShowInstall() {
    // Não mostrar se já instalado
    if (this.isStandalone || localStorage.getItem('pwa-installed') === 'true') {
      return false;
    }
    
    // Não mostrar se foi rejeitado nas últimas 24h
    const postponed = localStorage.getItem('pwa-postponed');
    if (postponed) {
      const timeSince = Date.now() - parseInt(postponed);
      if (timeSince < 24 * 60 * 60 * 1000) { // 24 horas
        return false;
      }
    }
    
    // Não mostrar se foi dispensado permanentemente
    if (localStorage.getItem('pwa-dismissed') === 'true') {
      return false;
    }
    
    return true;
  }
  
  init() {
    this.setupInstallPrompt();
    this.setupUpdateHandler();
    this.setupOfflineHandler();
    this.setupAppShortcuts();
    this.setupNotifications();
    this.setupAppBadge();
    
    console.log('📱 PWA Melhorado inicializado');
  }
  
  setupInstallPrompt() {
    // Capturar evento de instalação
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      this.deferredPrompt = e;
      
      // Só mostrar banner se usuário mostrou interesse
      this.addDiscreteInstallButton();
      this.checkInstallConditions();
    });
    
    // Detectar instalação bem-sucedida
    window.addEventListener('appinstalled', () => {
      console.log('✅ PWA instalado com sucesso!');
      this.hideInstallButton();
      this.showWelcomeMessage();
      this.deferredPrompt = null;
      localStorage.setItem('pwa-installed', 'true');
    });
  }
  
  addDiscreteInstallButton() {
    // Verificar se já foi instalado ou rejeitado recentemente
    if (localStorage.getItem('pwa-installed') === 'true' || 
        localStorage.getItem('pwa-dismissed') === 'true') {
      return;
    }
    
    // Criar botão discreto no header
    const installBtn = document.createElement('button');
    installBtn.id = 'discrete-install-btn';
    installBtn.className = 'discrete-install-btn';
    installBtn.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      background: linear-gradient(135deg, rgba(124, 58, 237, 0.9), rgba(0, 224, 255, 0.9));
      color: white;
      border: none;
      padding: 0.75rem;
      border-radius: 50%;
      width: 50px;
      height: 50px;
      cursor: pointer;
      z-index: 1000;
      box-shadow: 0 4px 20px rgba(124, 58, 237, 0.3);
      backdrop-filter: blur(10px);
      transition: all 0.3s ease;
      font-size: 1.2rem;
      display: flex;
      align-items: center;
      justify-content: center;
      opacity: 0;
      transform: scale(0.8);
      animation: fadeInScale 0.5s ease 2s forwards;
    `;
    
    installBtn.innerHTML = '📱';
    installBtn.title = 'Instalar aplicativo LS DESIGN';
    
    // Hover effects
    installBtn.addEventListener('mouseenter', () => {
      installBtn.style.transform = 'scale(1.1)';
      installBtn.style.boxShadow = '0 6px 25px rgba(124, 58, 237, 0.5)';
    });
    
    installBtn.addEventListener('mouseleave', () => {
      installBtn.style.transform = 'scale(1)';
      installBtn.style.boxShadow = '0 4px 20px rgba(124, 58, 237, 0.3)';
    });
    
    installBtn.addEventListener('click', () => {
      this.showInstallModal();
    });
    
    // Adicionar CSS da animação
    if (!document.querySelector('#install-animations')) {
      const style = document.createElement('style');
      style.id = 'install-animations';
      style.textContent = `
        @keyframes fadeInScale {
          to { opacity: 1; transform: scale(1); }
        }
        @keyframes pulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.05); }
        }
        .discrete-install-btn.pulse {
          animation: pulse 2s ease-in-out infinite;
        }
      `;
      document.head.appendChild(style);
    }
    
    document.body.appendChild(installBtn);
    
    // Adicionar pulse após 10 segundos para chamar atenção
    setTimeout(() => {
      if (installBtn.parentElement) {
        installBtn.classList.add('pulse');
      }
    }, 10000);
  }
  
  checkInstallConditions() {
    // Verificar se usuário passou tempo suficiente no site
    setTimeout(() => {
      const timeSpent = Date.now() - this.startTime;
      const scrollDepth = window.scrollY / (document.body.scrollHeight - window.innerHeight);
      
      // Se usuário passou 30+ segundos E scrollou 30%+, mostrar tooltip
      if (timeSpent > 30000 && scrollDepth > 0.3) {
        this.showInstallTooltip();
      }
    }, 30000);
  }
  
  showInstallTooltip() {
    const btn = document.getElementById('discrete-install-btn');
    if (!btn || localStorage.getItem('tooltip-shown') === 'true') return;
    
    const tooltip = document.createElement('div');
    tooltip.style.cssText = `
      position: fixed;
      top: 80px;
      right: 20px;
      background: var(--bg1);
      color: var(--txt);
      padding: 1rem 1.5rem;
      border-radius: 12px;
      border: 1px solid rgba(124, 58, 237, 0.3);
      box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
      z-index: 1001;
      max-width: 250px;
      font-size: 0.9rem;
      animation: slideInRight 0.5s ease;
    `;
    
    tooltip.innerHTML = `
      <div style="font-weight: 600; margin-bottom: 0.5rem; color: var(--acc);">💡 Dica</div>
      <div>Instale o app para acesso mais rápido e experiência nativa!</div>
      <button onclick="this.parentElement.remove()" style="position: absolute; top: 5px; right: 8px; background: none; border: none; color: var(--muted); cursor: pointer;">×</button>
    `;
    
    document.body.appendChild(tooltip);
    localStorage.setItem('tooltip-shown', 'true');
    
    // Auto-remove após 8 segundos
    setTimeout(() => {
      if (tooltip.parentElement) tooltip.remove();
    }, 8000);
  }
  
  showInstallModal() {
    // Modal de instalação mais elegante
    const modal = document.createElement('div');
    modal.id = 'install-modal';
    modal.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background: rgba(0, 0, 0, 0.8);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 10000;
      backdrop-filter: blur(10px);
      animation: fadeIn 0.3s ease;
    `;
    
    const modalContent = document.createElement('div');
    modalContent.style.cssText = `
      background: var(--bg1);
      border-radius: 20px;
      padding: 2.5rem;
      max-width: 450px;
      width: 90%;
      text-align: center;
      border: 1px solid rgba(124, 58, 237, 0.3);
      box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5);
      position: relative;
      animation: scaleIn 0.3s ease;
    `;
    
    modalContent.innerHTML = `
      <button onclick="this.closest('#install-modal').remove()" style="position: absolute; top: 15px; right: 20px; background: none; border: none; color: var(--muted); font-size: 1.5rem; cursor: pointer; opacity: 0.7;">×</button>
      
      <div style="font-size: 4rem; margin-bottom: 1.5rem;">📱</div>
      <h3 style="color: var(--txt); margin-bottom: 1rem; font-size: 1.5rem;">Instalar LS DESIGN App</h3>
      
      <div style="color: var(--muted); margin-bottom: 2rem; line-height: 1.6;">
        <p>Tenha acesso rápido ao LS DESIGN diretamente da sua tela inicial!</p>
        
        <div style="background: rgba(124, 58, 237, 0.1); border-radius: 12px; padding: 1.5rem; margin: 1.5rem 0; border: 1px solid rgba(124, 58, 237, 0.2);">
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; text-align: left;">
            <div><strong style="color: var(--acc);">✨</strong> Acesso instantâneo</div>
            <div><strong style="color: var(--acc);">🚀</strong> Carregamento mais rápido</div>
            <div><strong style="color: var(--acc);">📱</strong> Experiência nativa</div>
            <div><strong style="color: var(--acc);">🔔</strong> Notificações (opcional)</div>
          </div>
        </div>
      </div>
      
      <div style="display: flex; gap: 1rem; justify-content: center;">
        <button id="install-now-btn" style="background: linear-gradient(135deg, var(--acc), var(--acc2)); color: white; border: none; padding: 1rem 2rem; border-radius: 12px; cursor: pointer; font-weight: 600; font-size: 1rem; flex: 1; max-width: 150px;">
          📥 Instalar
        </button>
        <button id="maybe-later-btn" style="background: rgba(255,255,255,0.1); color: var(--txt); border: 1px solid rgba(255,255,255,0.2); padding: 1rem 2rem; border-radius: 12px; cursor: pointer; font-weight: 600; font-size: 1rem; flex: 1; max-width: 150px;">
          Talvez depois
        </button>
      </div>
      
      <div style="margin-top: 1.5rem; font-size: 0.8rem; color: var(--muted); opacity: 0.8;">
        Você pode desinstalar a qualquer momento
      </div>
    `;
    
    // Adicionar animações CSS
    const style = document.createElement('style');
    style.textContent = `
      @keyframes fadeIn {
        from { opacity: 0; }
        to { opacity: 1; }
      }
      @keyframes scaleIn {
        from { transform: scale(0.9); opacity: 0; }
        to { transform: scale(1); opacity: 1; }
      }
    `;
    document.head.appendChild(style);
    
    modal.appendChild(modalContent);
    document.body.appendChild(modal);
    
    // Event listeners
    modalContent.querySelector('#install-now-btn').addEventListener('click', () => {
      this.installApp();
      modal.remove();
    });
    
    modalContent.querySelector('#maybe-later-btn').addEventListener('click', () => {
      modal.remove();
      // Marcar como adiado por 24 horas
      localStorage.setItem('pwa-postponed', Date.now().toString());
    });
    
    // Fechar clicando fora
    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        modal.remove();
      }
    });
  }
  
  async installApp() {
    if (!this.deferredPrompt) return;
    
    try {
      const result = await this.deferredPrompt.prompt();
      console.log('📱 Resultado da instalação:', result.outcome);
      
      if (result.outcome === 'accepted') {
        this.showInstallProgress();
      }
      
      this.deferredPrompt = null;
    } catch (error) {
      console.error('Erro na instalação:', error);
    }
  }
  
  showInstallProgress() {
    const banner = document.getElementById('install-banner');
    if (banner) {
      banner.innerHTML = `
        <div style="display: flex; align-items: center; gap: 1rem; justify-content: center;">
          <div style="font-size: 2rem;">⏳</div>
          <div style="font-weight: 600;">Instalando aplicativo...</div>
        </div>
      `;
    }
  }
  
  hideInstallButton() {
    const btn = document.getElementById('discrete-install-btn');
    if (btn) {
      btn.style.animation = 'fadeOut 0.3s ease forwards';
      setTimeout(() => btn.remove(), 300);
    }
    
    // Adicionar animação de saída
    if (!document.querySelector('#fadeout-animation')) {
      const style = document.createElement('style');
      style.id = 'fadeout-animation';
      style.textContent = `
        @keyframes fadeOut {
          from { opacity: 1; transform: scale(1); }
          to { opacity: 0; transform: scale(0.8); }
        }
      `;
      document.head.appendChild(style);
    }
  }
  
  showWelcomeMessage() {
    const welcome = document.createElement('div');
    welcome.style.cssText = `
      position: fixed;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      background: var(--bg1);
      border: 1px solid rgba(124, 58, 237, 0.3);
      border-radius: 16px;
      padding: 2rem;
      text-align: center;
      z-index: 10001;
      max-width: 90vw;
      width: 400px;
      box-shadow: 0 20px 40px rgba(0, 0, 0, 0.5);
    `;
    
    welcome.innerHTML = `
      <div style="font-size: 4rem; margin-bottom: 1rem;">🎉</div>
      <h3 style="color: var(--txt); margin-bottom: 1rem;">Bem-vindo ao App!</h3>
      <p style="color: var(--muted); margin-bottom: 1.5rem;">
        LS DESIGN agora está instalado como aplicativo. 
        Acesse rapidamente através do ícone na tela inicial.
      </p>
      <button onclick="this.parentElement.remove()" style="background: linear-gradient(135deg, var(--acc), var(--acc2)); color: white; border: none; padding: 0.75rem 2rem; border-radius: 8px; cursor: pointer; font-weight: 600;">
        Começar a Usar
      </button>
    `;
    
    document.body.appendChild(welcome);
    
    // Auto-remove após 5 segundos
    setTimeout(() => {
      if (welcome.parentElement) welcome.remove();
    }, 5000);
  }
  
  setupUpdateHandler() {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.addEventListener('controllerchange', () => {
        window.location.reload();
      });
      
      // Verificar atualizações periodicamente
      setInterval(() => {
        this.checkForUpdates();
      }, 60000); // A cada minuto
    }
  }
  
  async checkForUpdates() {
    if ('serviceWorker' in navigator) {
      const registration = await navigator.serviceWorker.getRegistration();
      if (registration) {
        registration.update();
      }
    }
  }
  
  showUpdateAvailable() {
    const updateBanner = document.createElement('div');
    updateBanner.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      background: linear-gradient(135deg, #22c55e, #16a34a);
      color: white;
      padding: 1rem 1.5rem;
      border-radius: 12px;
      box-shadow: 0 4px 20px rgba(34, 197, 94, 0.4);
      z-index: 10000;
      max-width: 300px;
      animation: slideInRight 0.5s ease;
    `;
    
    updateBanner.innerHTML = `
      <div style="display: flex; align-items: center; gap: 1rem;">
        <div style="font-size: 1.5rem;">🔄</div>
        <div style="flex: 1;">
          <div style="font-weight: 600; margin-bottom: 0.25rem;">
            Atualização Disponível
          </div>
          <div style="font-size: 0.9rem; opacity: 0.9;">
            Nova versão com melhorias
          </div>
        </div>
      </div>
      <div style="margin-top: 1rem; text-align: right;">
        <button onclick="location.reload()" style="background: rgba(255,255,255,0.2); border: none; color: white; padding: 0.5rem 1rem; border-radius: 6px; cursor: pointer; font-weight: 600;">
          Atualizar
        </button>
      </div>
    `;
    
    document.body.appendChild(updateBanner);
    
    // Auto-remove após 10 segundos
    setTimeout(() => {
      if (updateBanner.parentElement) updateBanner.remove();
    }, 10000);
  }
  
  setupOfflineHandler() {
    window.addEventListener('online', () => {
      this.showConnectionStatus('online');
    });
    
    window.addEventListener('offline', () => {
      this.showConnectionStatus('offline');
    });
  }
  
  showConnectionStatus(status) {
    const statusBanner = document.createElement('div');
    const isOnline = status === 'online';
    
    statusBanner.style.cssText = `
      position: fixed;
      bottom: 20px;
      right: 20px;
      background: ${isOnline ? 'linear-gradient(135deg, #22c55e, #16a34a)' : 'linear-gradient(135deg, #ef4444, #dc2626)'};
      color: white;
      padding: 1rem 1.5rem;
      border-radius: 12px;
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
      z-index: 10000;
      animation: slideInUp 0.5s ease;
    `;
    
    statusBanner.innerHTML = `
      <div style="display: flex; align-items: center; gap: 1rem;">
        <div style="font-size: 1.5rem;">${isOnline ? '🌐' : '📡'}</div>
        <div>
          <div style="font-weight: 600;">
            ${isOnline ? 'Conectado' : 'Sem Conexão'}
          </div>
          <div style="font-size: 0.9rem; opacity: 0.9;">
            ${isOnline ? 'Sincronizando dados...' : 'Modo offline ativo'}
          </div>
        </div>
      </div>
    `;
    
    document.body.appendChild(statusBanner);
    
    // Auto-remove
    setTimeout(() => {
      if (statusBanner.parentElement) statusBanner.remove();
    }, isOnline ? 3000 : 5000);
  }
  
  setupAppShortcuts() {
    // Adicionar atalhos do app no manifest
    if (this.isStandalone) {
      // Registrar atalhos de teclado
      document.addEventListener('keydown', (e) => {
        if (e.ctrlKey || e.metaKey) {
          switch (e.key) {
            case '1':
              e.preventDefault();
              document.getElementById('inicio')?.scrollIntoView({ behavior: 'smooth' });
              break;
            case '2':
              e.preventDefault();
              document.getElementById('servicos')?.scrollIntoView({ behavior: 'smooth' });
              break;
            case '3':
              e.preventDefault();
              document.getElementById('planos')?.scrollIntoView({ behavior: 'smooth' });
              break;
            case '4':
              e.preventDefault();
              document.getElementById('portfolio')?.scrollIntoView({ behavior: 'smooth' });
              break;
          }
        }
      });
    }
  }
  
  setupNotifications() {
    // Solicitar permissão para notificações
    if ('Notification' in window && this.isStandalone) {
      if (Notification.permission === 'default') {
        setTimeout(() => {
          this.requestNotificationPermission();
        }, 30000); // Após 30 segundos de uso
      }
    }
  }
  
  async requestNotificationPermission() {
    const permission = await Notification.requestPermission();
    if (permission === 'granted') {
      this.showNotification('🎉 Notificações ativadas!', 'Você receberá atualizações sobre novos recursos e ofertas.');
    }
  }
  
  showNotification(title, body, options = {}) {
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification(title, {
        body,
        icon: '/icon-192.png',
        badge: '/icon-192.png',
        tag: 'ls-design',
        ...options
      });
    }
  }
  
  setupAppBadge() {
    // Badge do app (experimental)
    if ('setAppBadge' in navigator) {
      // Exemplo: mostrar badge quando há atualizações
      if (this.updateAvailable) {
        navigator.setAppBadge(1);
      }
    }
  }
  
  // Métodos públicos
  async shareContent(title, text, url) {
    if ('share' in navigator) {
      try {
        await navigator.share({ title, text, url });
        return true;
      } catch (error) {
        console.log('Compartilhamento cancelado');
        return false;
      }
    }
    
    // Fallback para clipboard
    if ('clipboard' in navigator) {
      await navigator.clipboard.writeText(url);
      this.showNotification('🔗 Link copiado!', 'O link foi copiado para a área de transferência.');
      return true;
    }
    
    return false;
  }
  
  async addToHomeScreen() {
    if (this.deferredPrompt) {
      return await this.installApp();
    }
    return false;
  }
}

// Inicializar PWA melhorado
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    window.enhancedPWA = new EnhancedPWA();
  });
} else {
  window.enhancedPWA = new EnhancedPWA();
}

// Expor globalmente
window.EnhancedPWA = EnhancedPWA;

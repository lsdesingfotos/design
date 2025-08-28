// Sistema de Performance Boost para LS DESIGN
class PerformanceBoost {
  constructor() {
    this.isLowEndDevice = this.detectLowEndDevice();
    this.connectionSpeed = this.detectConnectionSpeed();
    this.optimizationLevel = this.determineOptimizationLevel();
    
    this.init();
  }
  
  init() {
    // Aplicar otimizações baseadas no dispositivo
    this.applyDeviceOptimizations();
    
    // Otimizar carregamento de recursos
    this.optimizeResourceLoading();
    
    // Implementar lazy loading inteligente
    this.setupIntelligentLazyLoading();
    
    // Otimizar animações
    this.optimizeAnimations();
    
    // Monitorar performance
    this.setupPerformanceMonitoring();
    
    console.log(`🚀 Performance Boost ativo - Nível: ${this.optimizationLevel}`);
  }
  
  detectLowEndDevice() {
    // Detectar dispositivos com recursos limitados
    const memory = navigator.deviceMemory || 4;
    const cores = navigator.hardwareConcurrency || 4;
    const connection = navigator.connection;
    
    return memory <= 2 || cores <= 2 || 
           (connection && ['slow-2g', '2g', '3g'].includes(connection.effectiveType));
  }
  
  detectConnectionSpeed() {
    const connection = navigator.connection;
    if (!connection) return 'unknown';
    
    const effectiveType = connection.effectiveType;
    const downlink = connection.downlink;
    
    if (effectiveType === '4g' && downlink > 10) return 'fast';
    if (effectiveType === '4g' || downlink > 1.5) return 'medium';
    return 'slow';
  }
  
  determineOptimizationLevel() {
    if (this.isLowEndDevice || this.connectionSpeed === 'slow') return 'aggressive';
    if (this.connectionSpeed === 'medium') return 'moderate';
    return 'light';
  }
  
  applyDeviceOptimizations() {
    const root = document.documentElement;
    
    if (this.optimizationLevel === 'aggressive') {
      // Desabilitar animações complexas
      root.style.setProperty('--animation-duration', '0.1s');
      root.style.setProperty('--transition-duration', '0.1s');
      
      // Reduzir blur effects
      root.style.setProperty('--blur-amount', '5px');
      
      // Simplificar gradientes
      this.simplifyGradients();
      
      console.log('🔧 Otimizações agressivas aplicadas');
    } else if (this.optimizationLevel === 'moderate') {
      root.style.setProperty('--animation-duration', '0.2s');
      root.style.setProperty('--blur-amount', '10px');
      
      console.log('⚡ Otimizações moderadas aplicadas');
    }
  }
  
  simplifyGradients() {
    // Substituir gradientes complexos por cores sólidas em dispositivos lentos
    const style = document.createElement('style');
    style.textContent = `
      .blob { display: none !important; }
      .aurora { opacity: 0.2 !important; }
      body { background: var(--bg1) !important; }
    `;
    document.head.appendChild(style);
  }
  
  optimizeResourceLoading() {
    // Priorizar recursos críticos
    this.preloadCriticalResources();
    
    // Defer recursos não-críticos
    this.deferNonCriticalResources();
    
    // Implementar resource hints
    this.addResourceHints();
  }
  
  preloadCriticalResources() {
    const criticalResources = [
      { href: 'assets/css/styles-extra.css', as: 'style' },
      { href: 'assets/js/upload-handler.js', as: 'script' }
    ];
    
    criticalResources.forEach(resource => {
      if (!document.querySelector(`link[href="${resource.href}"]`)) {
        const link = document.createElement('link');
        link.rel = 'preload';
        link.href = resource.href;
        link.as = resource.as;
        document.head.appendChild(link);
      }
    });
  }
  
  deferNonCriticalResources() {
    // Defer scripts não-críticos
    const scripts = document.querySelectorAll('script[src]');
    scripts.forEach(script => {
      if (!script.hasAttribute('defer') && 
          !script.src.includes('upload') && 
          !script.src.includes('critical')) {
        script.defer = true;
      }
    });
  }
  
  addResourceHints() {
    const hints = [
      { rel: 'dns-prefetch', href: 'https://fonts.googleapis.com' },
      { rel: 'dns-prefetch', href: 'https://wa.me' },
      { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: true }
    ];
    
    hints.forEach(hint => {
      if (!document.querySelector(`link[href="${hint.href}"]`)) {
        const link = document.createElement('link');
        Object.assign(link, hint);
        document.head.appendChild(link);
      }
    });
  }
  
  setupIntelligentLazyLoading() {
    // Lazy loading com intersection observer otimizado
    const imageObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const img = entry.target;
          this.loadImageOptimized(img);
          imageObserver.unobserve(img);
        }
      });
    }, {
      rootMargin: this.optimizationLevel === 'aggressive' ? '50px' : '100px',
      threshold: 0.1
    });
    
    // Observar imagens
    document.querySelectorAll('img[data-src], img[loading="lazy"]').forEach(img => {
      imageObserver.observe(img);
    });
    
    // Lazy loading para seções
    this.setupSectionLazyLoading();
  }
  
  loadImageOptimized(img) {
    const src = img.dataset.src || img.src;
    
    // Criar versão otimizada da URL se necessário
    const optimizedSrc = this.getOptimizedImageUrl(src);
    
    // Preload da imagem
    const tempImg = new Image();
    tempImg.onload = () => {
      img.src = optimizedSrc;
      img.classList.add('loaded');
    };
    tempImg.onerror = () => {
      img.src = src; // Fallback para original
    };
    tempImg.src = optimizedSrc;
  }
  
  getOptimizedImageUrl(src) {
    // Para dispositivos lentos, reduzir qualidade
    if (this.optimizationLevel === 'aggressive' && src.includes('.jpg')) {
      // Simular compressão (em produção, usar service de otimização)
      return src;
    }
    return src;
  }
  
  setupSectionLazyLoading() {
    const sectionObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const section = entry.target;
          section.classList.add('section-loaded');
          
          // Carregar recursos específicos da seção
          this.loadSectionResources(section);
          sectionObserver.unobserve(section);
        }
      });
    }, { rootMargin: '200px' });
    
    document.querySelectorAll('section').forEach(section => {
      sectionObserver.observe(section);
    });
  }
  
  loadSectionResources(section) {
    // Carregar recursos específicos quando seção for visível
    const sectionId = section.id;
    
    if (sectionId === 'portfolio') {
      this.loadPortfolioImages();
    } else if (sectionId === 'servicos') {
      this.initializeServiceAnimations();
    }
  }
  
  loadPortfolioImages() {
    const portfolioImages = document.querySelectorAll('#portfolio img');
    portfolioImages.forEach((img, index) => {
      setTimeout(() => {
        if (img.dataset.src) {
          this.loadImageOptimized(img);
        }
      }, index * 100); // Stagger loading
    });
  }
  
  initializeServiceAnimations() {
    if (this.optimizationLevel !== 'aggressive') {
      const serviceItems = document.querySelectorAll('.svc .item');
      serviceItems.forEach((item, index) => {
        setTimeout(() => {
          item.classList.add('animate-in');
        }, index * 50);
      });
    }
  }
  
  optimizeAnimations() {
    // Reduzir animações baseado na performance
    if (this.isLowEndDevice) {
      document.body.classList.add('reduced-motion');
      
      // CSS para reduzir animações
      const style = document.createElement('style');
      style.textContent = `
        .reduced-motion * {
          animation-duration: 0.1s !important;
          transition-duration: 0.1s !important;
        }
        .reduced-motion .blob,
        .reduced-motion .aurora,
        .reduced-motion #particles-canvas {
          display: none !important;
        }
      `;
      document.head.appendChild(style);
    }
  }
  
  setupPerformanceMonitoring() {
    // Monitorar métricas de performance
    if ('PerformanceObserver' in window) {
      // Largest Contentful Paint
      const lcpObserver = new PerformanceObserver((list) => {
        const entries = list.getEntries();
        const lastEntry = entries[entries.length - 1];
        console.log('📊 LCP:', lastEntry.startTime.toFixed(2) + 'ms');
        
        if (lastEntry.startTime > 2500) {
          this.applyEmergencyOptimizations();
        }
      });
      lcpObserver.observe({ entryTypes: ['largest-contentful-paint'] });
      
      // First Input Delay
      const fidObserver = new PerformanceObserver((list) => {
        const entries = list.getEntries();
        entries.forEach(entry => {
          console.log('📊 FID:', entry.processingStart - entry.startTime + 'ms');
        });
      });
      fidObserver.observe({ entryTypes: ['first-input'] });
    }
    
    // Monitorar uso de memória
    if ('memory' in performance) {
      setInterval(() => {
        const memory = performance.memory;
        const used = (memory.usedJSHeapSize / 1048576).toFixed(2);
        const limit = (memory.jsHeapSizeLimit / 1048576).toFixed(2);
        
        if (memory.usedJSHeapSize / memory.jsHeapSizeLimit > 0.8) {
          console.warn('⚠️ Alto uso de memória:', used + 'MB/' + limit + 'MB');
          this.freeMemory();
        }
      }, 30000);
    }
  }
  
  applyEmergencyOptimizations() {
    console.log('🚨 Aplicando otimizações de emergência...');
    
    // Desabilitar todas as animações
    document.body.classList.add('emergency-mode');
    
    // Remover elementos decorativos
    document.querySelectorAll('.aurora, .blob, #particles-canvas').forEach(el => {
      el.style.display = 'none';
    });
    
    // Simplificar estilos
    const emergencyStyle = document.createElement('style');
    emergencyStyle.textContent = `
      .emergency-mode * {
        animation: none !important;
        transition: none !important;
        transform: none !important;
        filter: none !important;
        backdrop-filter: none !important;
      }
    `;
    document.head.appendChild(emergencyStyle);
  }
  
  freeMemory() {
    // Limpar recursos não utilizados
    document.querySelectorAll('img').forEach(img => {
      if (img.src.startsWith('blob:')) {
        URL.revokeObjectURL(img.src);
      }
    });
    
    // Forçar garbage collection se disponível
    if (window.gc) {
      window.gc();
    }
  }
  
  // Método público para ajustar otimizações
  adjustOptimization(level) {
    this.optimizationLevel = level;
    this.applyDeviceOptimizations();
    console.log(`🔧 Nível de otimização alterado para: ${level}`);
  }
}

// Inicializar quando DOM estiver pronto
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    window.performanceBoost = new PerformanceBoost();
  });
} else {
  window.performanceBoost = new PerformanceBoost();
}

// Expor globalmente
window.PerformanceBoost = PerformanceBoost;

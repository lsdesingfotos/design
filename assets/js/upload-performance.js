// Sistema de Performance Otimizada para Upload de Imagens
class UploadPerformanceOptimizer {
  constructor() {
    this.compressionWorker = null;
    this.uploadQueue = [];
    this.isProcessing = false;
    this.maxFileSize = 10 * 1024 * 1024; // 10MB
    this.compressionQuality = 0.8;
    
    this.initWorker();
    this.setupPerformanceMonitoring();
  }
  
  initWorker() {
    // Web Worker para compressão de imagens em background
    const workerCode = `
      self.onmessage = function(e) {
        const { imageData, quality, maxWidth, maxHeight } = e.data;
        
        // Criar canvas para redimensionamento
        const canvas = new OffscreenCanvas(maxWidth, maxHeight);
        const ctx = canvas.getContext('2d');
        
        // Redimensionar e comprimir
        createImageBitmap(imageData).then(bitmap => {
          const { width, height } = bitmap;
          const ratio = Math.min(maxWidth / width, maxHeight / height);
          const newWidth = width * ratio;
          const newHeight = height * ratio;
          
          canvas.width = newWidth;
          canvas.height = newHeight;
          
          ctx.drawImage(bitmap, 0, 0, newWidth, newHeight);
          
          canvas.convertToBlob({ type: 'image/jpeg', quality }).then(blob => {
            self.postMessage({ success: true, blob, originalSize: imageData.size, newSize: blob.size });
          });
        }).catch(error => {
          self.postMessage({ success: false, error: error.message });
        });
      };
    `;
    
    const blob = new Blob([workerCode], { type: 'application/javascript' });
    this.compressionWorker = new Worker(URL.createObjectURL(blob));
  }
  
  setupPerformanceMonitoring() {
    // Monitor de performance
    this.performanceMetrics = {
      totalFiles: 0,
      processedFiles: 0,
      totalOriginalSize: 0,
      totalCompressedSize: 0,
      processingTime: 0
    };
  }
  
  async optimizeFiles(files) {
    const startTime = performance.now();
    const optimizedFiles = [];
    
    this.performanceMetrics.totalFiles = files.length;
    this.performanceMetrics.totalOriginalSize = files.reduce((sum, file) => sum + file.size, 0);
    
    // Mostrar progresso
    this.showOptimizationProgress();
    
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      
      try {
        let optimizedFile = file;
        
        // Comprimir se necessário
        if (file.size > this.maxFileSize || this.shouldCompress(file)) {
          optimizedFile = await this.compressImage(file);
          this.updateProgress(i + 1, files.length, `Otimizando ${file.name}...`);
        }
        
        // Adicionar metadados de organização
        optimizedFile.organizationData = {
          originalName: file.name,
          originalSize: file.size,
          optimizedSize: optimizedFile.size,
          compressionRatio: ((file.size - optimizedFile.size) / file.size * 100).toFixed(1),
          timestamp: new Date().toISOString(),
          category: this.categorizeFile(file)
        };
        
        optimizedFiles.push(optimizedFile);
        this.performanceMetrics.processedFiles++;
        
      } catch (error) {
        console.error('Erro ao otimizar arquivo:', file.name, error);
        optimizedFiles.push(file); // Manter original se falhar
      }
    }
    
    this.performanceMetrics.processingTime = performance.now() - startTime;
    this.performanceMetrics.totalCompressedSize = optimizedFiles.reduce((sum, file) => sum + file.size, 0);
    
    this.hideOptimizationProgress();
    this.showOptimizationSummary();
    
    return optimizedFiles;
  }
  
  shouldCompress(file) {
    // Comprimir se arquivo for maior que 2MB ou se for JPG de alta qualidade
    return file.size > 2 * 1024 * 1024 || 
           (file.type === 'image/jpeg' && file.size > 1024 * 1024);
  }
  
  async compressImage(file) {
    return new Promise((resolve, reject) => {
      const maxWidth = 1920;
      const maxHeight = 1080;
      
      this.compressionWorker.onmessage = (e) => {
        const { success, blob, error } = e.data;
        
        if (success) {
          // Criar novo arquivo com metadados preservados
          const compressedFile = new File([blob], file.name, {
            type: 'image/jpeg',
            lastModified: file.lastModified
          });
          resolve(compressedFile);
        } else {
          reject(new Error(error));
        }
      };
      
      this.compressionWorker.postMessage({
        imageData: file,
        quality: this.compressionQuality,
        maxWidth,
        maxHeight
      });
    });
  }
  
  categorizeFile(file) {
    const name = file.name.toLowerCase();
    const size = file.size;
    
    // Categorizar por tipo e tamanho
    if (name.includes('logo') || name.includes('icon')) return 'logo';
    if (name.includes('banner') || name.includes('header')) return 'banner';
    if (name.includes('produto') || name.includes('product')) return 'produto';
    if (size > 5 * 1024 * 1024) return 'alta_resolucao';
    if (file.type.includes('png')) return 'png_transparente';
    
    return 'geral';
  }
  
  showOptimizationProgress() {
    const modal = document.createElement('div');
    modal.id = 'optimization-progress';
    modal.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background: rgba(0, 0, 0, 0.9);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 10002;
      backdrop-filter: blur(10px);
    `;
    
    modal.innerHTML = `
      <div style="background: var(--bg1); border-radius: 16px; padding: 2rem; max-width: 500px; width: 90%; text-align: center; border: 1px solid rgba(255, 255, 255, 0.1);">
        <div style="font-size: 3rem; margin-bottom: 1rem;">⚡</div>
        <h3 style="color: var(--txt); margin-bottom: 1rem;">Otimizando Imagens</h3>
        <p id="progress-text" style="color: var(--muted); margin-bottom: 1.5rem;">Preparando arquivos...</p>
        <div style="width: 100%; height: 8px; background: rgba(255,255,255,0.1); border-radius: 4px; overflow: hidden; margin-bottom: 1rem;">
          <div id="progress-bar" style="height: 100%; background: linear-gradient(90deg, #7c3aed, #00e0ff); width: 0%; transition: width 0.3s ease;"></div>
        </div>
        <div id="progress-stats" style="color: var(--muted); font-size: 0.9rem;">
          <div>Arquivos: <span id="file-count">0/0</span></div>
          <div>Economia de espaço: <span id="space-saved">0%</span></div>
        </div>
      </div>
    `;
    
    document.body.appendChild(modal);
  }
  
  updateProgress(current, total, message) {
    const progressText = document.getElementById('progress-text');
    const progressBar = document.getElementById('progress-bar');
    const fileCount = document.getElementById('file-count');
    const spaceSaved = document.getElementById('space-saved');
    
    if (progressText) progressText.textContent = message;
    if (progressBar) progressBar.style.width = `${(current / total) * 100}%`;
    if (fileCount) fileCount.textContent = `${current}/${total}`;
    
    // Calcular economia de espaço
    if (this.performanceMetrics.totalOriginalSize > 0) {
      const saved = ((this.performanceMetrics.totalOriginalSize - this.performanceMetrics.totalCompressedSize) / this.performanceMetrics.totalOriginalSize * 100);
      if (spaceSaved) spaceSaved.textContent = `${saved.toFixed(1)}%`;
    }
  }
  
  hideOptimizationProgress() {
    const modal = document.getElementById('optimization-progress');
    if (modal) modal.remove();
  }
  
  showOptimizationSummary() {
    const modal = document.createElement('div');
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
      z-index: 10001;
      backdrop-filter: blur(5px);
    `;
    
    const originalSize = this.formatFileSize(this.performanceMetrics.totalOriginalSize);
    const compressedSize = this.formatFileSize(this.performanceMetrics.totalCompressedSize);
    const spaceSaved = this.performanceMetrics.totalOriginalSize > 0 ? 
      ((this.performanceMetrics.totalOriginalSize - this.performanceMetrics.totalCompressedSize) / this.performanceMetrics.totalOriginalSize * 100).toFixed(1) : 0;
    const timeSpent = (this.performanceMetrics.processingTime / 1000).toFixed(1);
    
    modal.innerHTML = `
      <div style="background: var(--bg1); border-radius: 16px; padding: 2rem; max-width: 500px; width: 90%; text-align: center; border: 1px solid rgba(255, 255, 255, 0.1);">
        <div style="font-size: 3rem; margin-bottom: 1rem;">🚀</div>
        <h3 style="color: var(--txt); margin-bottom: 1rem;">Otimização Concluída!</h3>
        
        <div style="background: rgba(124, 58, 237, 0.1); border-radius: 12px; padding: 1.5rem; margin-bottom: 1.5rem; border: 1px solid rgba(124, 58, 237, 0.3);">
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; text-align: left;">
            <div>
              <strong style="color: var(--txt);">Arquivos:</strong><br>
              <span style="color: var(--muted);">${this.performanceMetrics.processedFiles}/${this.performanceMetrics.totalFiles}</span>
            </div>
            <div>
              <strong style="color: var(--txt);">Tempo:</strong><br>
              <span style="color: var(--muted);">${timeSpent}s</span>
            </div>
            <div>
              <strong style="color: var(--txt);">Tamanho Original:</strong><br>
              <span style="color: var(--muted);">${originalSize}</span>
            </div>
            <div>
              <strong style="color: var(--txt);">Tamanho Final:</strong><br>
              <span style="color: var(--muted);">${compressedSize}</span>
            </div>
          </div>
          <div style="margin-top: 1rem; padding-top: 1rem; border-top: 1px solid rgba(255,255,255,0.1); text-align: center;">
            <strong style="color: #22c55e; font-size: 1.2rem;">💾 ${spaceSaved}% de economia!</strong>
          </div>
        </div>
        
        <button onclick="this.parentElement.parentElement.remove()" style="padding: 0.75rem 2rem; border-radius: 8px; border: none; background: linear-gradient(135deg, var(--acc), var(--acc2)); color: white; cursor: pointer; font-weight: 600;">
          Continuar
        </button>
      </div>
    `;
    
    document.body.appendChild(modal);
    
    // Auto-fechar após 5 segundos
    setTimeout(() => {
      if (modal.parentElement) modal.remove();
    }, 5000);
  }
  
  formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }
  
  // Função para criar pastas organizadas
  createOrganizedStructure(files, customerName) {
    const structure = {
      folderName: `${customerName.toUpperCase().replace(/\s+/g, '_')}_${new Date().toISOString().slice(0, 10)}`,
      categories: {
        'ORIGINAIS': [],
        'ALTA_RESOLUCAO': [],
        'PRODUTOS': [],
        'LOGOS_ICONES': [],
        'BANNERS': [],
        'OUTROS': []
      },
      metadata: {
        totalFiles: files.length,
        totalSize: files.reduce((sum, file) => sum + file.size, 0),
        createdAt: new Date().toISOString(),
        customer: customerName
      }
    };
    
    files.forEach(file => {
      const category = this.categorizeFile(file);
      const targetFolder = this.mapCategoryToFolder(category);
      structure.categories[targetFolder].push({
        name: file.name,
        size: file.size,
        type: file.type,
        category: category,
        organizationData: file.organizationData
      });
    });
    
    return structure;
  }
  
  mapCategoryToFolder(category) {
    const mapping = {
      'logo': 'LOGOS_ICONES',
      'banner': 'BANNERS',
      'produto': 'PRODUTOS',
      'alta_resolucao': 'ALTA_RESOLUCAO',
      'png_transparente': 'OUTROS',
      'geral': 'ORIGINAIS'
    };
    
    return mapping[category] || 'OUTROS';
  }
}

// Integração com o UploadHandler existente
window.UploadPerformanceOptimizer = UploadPerformanceOptimizer;

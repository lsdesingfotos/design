// Service Worker Otimizado para LS DESIGN PWA
const CACHE_NAME = 'ls-design-v5-optimized';
const STATIC_CACHE = 'ls-design-static-v5';
const DYNAMIC_CACHE = 'ls-design-dynamic-v5';
const IMAGE_CACHE = 'ls-design-images-v5';

// Recursos críticos para cache imediato
const CRITICAL_RESOURCES = [
  '/',
  '/index.html',
  '/assets/css/styles-extra.css',
  '/assets/css/mobile-optimizations.css',
  '/assets/css/pwa-styles.css',
  '/assets/js/upload-handler.js',
  '/assets/js/upload-performance.js',
  '/site.webmanifest',
  '/favicon.svg'
];

// Recursos para cache sob demanda
const CACHE_ON_DEMAND = [
  '/assets/js/particles.js',
  '/assets/js/before-after.js',
  '/assets/js/faq.js',
  '/assets/js/performance-optimizer.js',
  '/assets/js/pwa-manager.js',
  '/assets/js/image-optimizer.js'
];

// Estratégia de cache por tipo de recurso
const CACHE_STRATEGIES = {
  images: 'cache-first',
  css: 'stale-while-revalidate',
  js: 'stale-while-revalidate',
  html: 'network-first',
  api: 'network-first'
};

// Instalar Service Worker
self.addEventListener('install', event => {
  console.log('SW: Instalando versão otimizada...');
  
  event.waitUntil(
    Promise.all([
      // Cache crítico
      caches.open(STATIC_CACHE).then(cache => {
        console.log('SW: Cacheando recursos críticos...');
        return cache.addAll(CRITICAL_RESOURCES.map(url => new Request(url, {cache: 'reload'})));
      }),
      
      // Pre-cache recursos importantes
      caches.open(DYNAMIC_CACHE).then(cache => {
        console.log('SW: Pre-cacheando recursos dinâmicos...');
        return cache.addAll(CACHE_ON_DEMAND);
      })
    ]).then(() => {
      console.log('SW: Cache inicial criado com sucesso');
      self.skipWaiting(); // Ativar imediatamente
    })
  );
});

// Ativar Service Worker
self.addEventListener('activate', event => {
  console.log('SW: Ativando versão otimizada...');
  
  event.waitUntil(
    Promise.all([
      // Limpar caches antigos
      caches.keys().then(cacheNames => {
        return Promise.all(
          cacheNames.map(cacheName => {
            if (cacheName !== STATIC_CACHE && 
                cacheName !== DYNAMIC_CACHE && 
                cacheName !== IMAGE_CACHE) {
              console.log('SW: Removendo cache antigo:', cacheName);
              return caches.delete(cacheName);
            }
          })
        );
      }),
      
      // Tomar controle imediatamente
      self.clients.claim()
    ]).then(() => {
      console.log('SW: Ativado e otimizado!');
    })
  );
});

// Interceptar requisições com estratégias otimizadas
self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  
  // Ignorar requisições não-GET e externas
  if (request.method !== 'GET' || !url.origin.includes(self.location.origin)) {
    return;
  }
  
  // Estratégia baseada no tipo de recurso
  if (url.pathname.match(/\.(jpg|jpeg|png|gif|webp|svg)$/i)) {
    event.respondWith(handleImageRequest(request));
  } else if (url.pathname.match(/\.(css)$/i)) {
    event.respondWith(handleCSSRequest(request));
  } else if (url.pathname.match(/\.(js)$/i)) {
    event.respondWith(handleJSRequest(request));
  } else if (url.pathname.endsWith('.html') || url.pathname === '/') {
    event.respondWith(handleHTMLRequest(request));
  } else {
    event.respondWith(handleGenericRequest(request));
  }
});

// Estratégia Cache-First para imagens (performance máxima)
async function handleImageRequest(request) {
  try {
    const cache = await caches.open(IMAGE_CACHE);
    const cachedResponse = await cache.match(request);
    
    if (cachedResponse) {
      // Revalidar em background se necessário
      if (shouldRevalidate(cachedResponse)) {
        fetch(request).then(response => {
          if (response.ok) {
            cache.put(request, response.clone());
          }
        }).catch(() => {}); // Silencioso
      }
      return cachedResponse;
    }
    
    // Buscar da rede e cachear
    const networkResponse = await fetch(request);
    if (networkResponse.ok) {
      cache.put(request, networkResponse.clone());
    }
    return networkResponse;
    
  } catch (error) {
    console.log('SW: Erro ao carregar imagem:', request.url);
    return new Response('', { status: 404 });
  }
}

// Estratégia Stale-While-Revalidate para CSS (balance performance/atualização)
async function handleCSSRequest(request) {
  try {
    const cache = await caches.open(STATIC_CACHE);
    const cachedResponse = await cache.match(request);
    
    // Sempre tentar revalidar em background
    const networkPromise = fetch(request).then(response => {
      if (response.ok) {
        cache.put(request, response.clone());
      }
      return response;
    }).catch(() => null);
    
    // Retornar cache imediatamente se disponível
    if (cachedResponse) {
      networkPromise; // Executar em background
      return cachedResponse;
    }
    
    // Se não há cache, aguardar rede
    return await networkPromise || new Response('/* Cache miss */', { 
      headers: { 'Content-Type': 'text/css' } 
    });
    
  } catch (error) {
    return new Response('/* Error loading CSS */', { 
      headers: { 'Content-Type': 'text/css' } 
    });
  }
}

// Estratégia Stale-While-Revalidate para JavaScript
async function handleJSRequest(request) {
  try {
    const cache = await caches.open(DYNAMIC_CACHE);
    const cachedResponse = await cache.match(request);
    
    // Revalidar em background
    const networkPromise = fetch(request).then(response => {
      if (response.ok) {
        cache.put(request, response.clone());
      }
      return response;
    }).catch(() => null);
    
    if (cachedResponse) {
      networkPromise; // Background update
      return cachedResponse;
    }
    
    return await networkPromise || new Response('console.log("Cache miss");', { 
      headers: { 'Content-Type': 'application/javascript' } 
    });
    
  } catch (error) {
    return new Response('console.error("Error loading script");', { 
      headers: { 'Content-Type': 'application/javascript' } 
    });
  }
}

// Estratégia Network-First para HTML (conteúdo sempre atualizado)
async function handleHTMLRequest(request) {
  try {
    // Tentar rede primeiro
    const networkResponse = await fetch(request);
    
    if (networkResponse.ok) {
      const cache = await caches.open(STATIC_CACHE);
      cache.put(request, networkResponse.clone());
      return networkResponse;
    }
    
    throw new Error('Network response not ok');
    
  } catch (error) {
    // Fallback para cache
    const cache = await caches.open(STATIC_CACHE);
    const cachedResponse = await cache.match(request);
    
    if (cachedResponse) {
      return cachedResponse;
    }
    
    // Página offline básica
    return new Response(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>LS DESIGN - Offline</title>
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <style>
          body { font-family: Arial, sans-serif; text-align: center; padding: 2rem; background: #0f1226; color: #e9ecf1; }
          h1 { color: #7c3aed; }
        </style>
      </head>
      <body>
        <h1>🔌 Você está offline</h1>
        <p>Verifique sua conexão com a internet e tente novamente.</p>
        <button onclick="location.reload()">🔄 Tentar Novamente</button>
      </body>
      </html>
    `, {
      headers: { 'Content-Type': 'text/html' }
    });
  }
}

// Estratégia genérica
async function handleGenericRequest(request) {
  try {
    const cache = await caches.open(DYNAMIC_CACHE);
    const cachedResponse = await cache.match(request);
    
    if (cachedResponse && !shouldRevalidate(cachedResponse)) {
      return cachedResponse;
    }
    
    const networkResponse = await fetch(request);
    if (networkResponse.ok) {
      cache.put(request, networkResponse.clone());
    }
    return networkResponse;
    
  } catch (error) {
    const cache = await caches.open(DYNAMIC_CACHE);
    return await cache.match(request) || new Response('Offline', { status: 503 });
  }
}

// Verificar se deve revalidar (baseado na idade do cache)
function shouldRevalidate(response) {
  const cacheDate = response.headers.get('date');
  if (!cacheDate) return true;
  
  const age = Date.now() - new Date(cacheDate).getTime();
  const maxAge = 1000 * 60 * 30; // 30 minutos
  
  return age > maxAge;
}

// Limpeza periódica de cache
self.addEventListener('message', event => {
  if (event.data && event.data.type === 'CLEAN_CACHE') {
    cleanOldCaches();
  }
  
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

async function cleanOldCaches() {
  try {
    const cacheNames = await caches.keys();
    const oldCaches = cacheNames.filter(name => 
      !name.includes('v5') && name.includes('ls-design')
    );
    
    await Promise.all(oldCaches.map(name => caches.delete(name)));
    console.log('SW: Caches antigos limpos:', oldCaches);
  } catch (error) {
    console.error('SW: Erro ao limpar caches:', error);
  }
}

// Limpeza automática a cada 24 horas
setInterval(cleanOldCaches, 24 * 60 * 60 * 1000);

console.log('SW: Service Worker otimizado carregado!');

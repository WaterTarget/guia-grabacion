/* Service worker de la Guía de Grabación (v6).
   - Caché: index.html y manifest de red primero; assets (fuentes, logos, escenas, íconos) caché primero.
   - Avisos: con Background Sync / Periodic Sync revisa en IndexedDB si hay tomas sin subir y avisa cuando hay Wi-Fi.
   - Nunca toca peticiones a Google (Apps Script / Drive): pasan directas. */
var VERSION = "6.4";
var CACHE = "guia-grabacion-v6-" + VERSION;
var DB_NAME = "guia_tomas_v6";
var PRECACHE = [
  "./", "./manifest.webmanifest",
  "assets/escenas.js",
  "assets/rubik-regular.ttf", "assets/rubik-medium.ttf", "assets/rubik-bold.ttf", "assets/rubik-extrabolditalic.ttf",
  "assets/logo-agranel.png", "assets/logo-watertarget.png", "assets/logo-icesupply.png",
  "assets/icon-192.png", "assets/icon-512.png", "assets/badge-96.png"
];
var HOSTS_DIRECTOS = ["script.google.com", "googleusercontent.com", "googleapis.com", "google.com"];

function hostDirecto(host){
  return HOSTS_DIRECTOS.some(function(h){ return host === h || host.slice(-(h.length + 1)) === "." + h; });
}

self.addEventListener("install", function(e){
  e.waitUntil(
    caches.open(CACHE).then(function(c){
      return Promise.all(PRECACHE.map(function(u){ return c.add(u).catch(function(){}); }));
    }).then(function(){ return self.skipWaiting(); })
  );
});

self.addEventListener("activate", function(e){
  e.waitUntil(
    caches.keys().then(function(keys){
      return Promise.all(keys.filter(function(k){ return k !== CACHE; }).map(function(k){ return caches.delete(k); }));
    }).then(function(){ return self.clients.claim(); })
  );
});

function redPrimero(req, claveCache, ignorarBusqueda){
  return fetch(req).then(function(r){
    if(r && r.ok){
      var copia = r.clone();
      caches.open(CACHE).then(function(c){ c.put(claveCache || req, copia); }).catch(function(){});
    }
    return r;
  }).catch(function(){
    return caches.open(CACHE).then(function(c){
      return c.match(claveCache || req, {ignoreSearch: !!ignorarBusqueda});
    }).then(function(r){
      if(r) return r;
      throw new Error("sin red y sin caché");
    });
  });
}

function cachePrimero(req){
  return caches.open(CACHE).then(function(c){
    return c.match(req).then(function(hit){
      if(hit) return hit;
      return fetch(req).then(function(r){
        if(r && r.ok){ c.put(req, r.clone()).catch(function(){}); }
        return r;
      });
    });
  });
}

self.addEventListener("fetch", function(e){
  var req = e.request;
  if(req.method !== "GET") return;
  var url;
  try{ url = new URL(req.url); }catch(err){ return; }
  if(hostDirecto(url.hostname)) return;                 /* Google: directo, sin caché */
  if(url.origin !== self.location.origin) return;
  var path = url.pathname;
  if(/\/sw\.js$/.test(path)) return;                    /* el navegador ya lo trae de la red */
  var scopeUrl = new URL("./", self.location.href);
  if(req.mode === "navigate" || /\/index\.html$/.test(path) || path === scopeUrl.pathname){
    var clave = new URL("./", self.location.href).href;  /* una sola copia de la página, sin importar ?marca= o ?subir= */
    e.respondWith(redPrimero(req, new Request(clave), true));
    return;
  }
  if(/\/manifest\.webmanifest$/.test(path)){
    e.respondWith(redPrimero(req));
    return;
  }
  if(/\/assets\//.test(path)){
    e.respondWith(cachePrimero(req));
  }
});

/* ---------- Avisos de tomas pendientes ---------- */
function contarPendientes(){
  return new Promise(function(resolve){
    var r;
    try{ r = indexedDB.open(DB_NAME); }catch(err){ resolve(0); return; }   /* sin versión: no cambia el esquema */
    r.onupgradeneeded = function(ev){            /* la base no existía: no crear nada */
      try{ ev.target.transaction.abort(); }catch(err){}
    };
    r.onerror = function(){ resolve(0); };
    r.onblocked = function(){ resolve(0); };
    r.onsuccess = function(ev){
      var db = ev.target.result;
      try{
        if(!db.objectStoreNames.contains("tomas")){ db.close(); resolve(0); return; }
        var q = db.transaction("tomas", "readonly").objectStore("tomas").getAll();
        q.onsuccess = function(){
          var n = (q.result || []).filter(function(m){ return m && m.estado !== "subido"; }).length;
          db.close(); resolve(n);
        };
        q.onerror = function(){ db.close(); resolve(0); };
      }catch(err){ try{ db.close(); }catch(e2){} resolve(0); }
    };
  });
}

function hayWifi(){
  var c = self.navigator.connection;
  if(c && c.type && c.type !== "unknown") return c.type === "wifi" || c.type === "ethernet";
  return self.navigator.onLine !== false;   /* tipo desconocido: se avisa si hay conexión */
}

function ventanaVisible(){
  return self.clients.matchAll({type: "window", includeUncontrolled: true}).then(function(list){
    return list.some(function(c){ return c.visibilityState === "visible"; });
  });
}

function mostrarAviso(n){
  return self.registration.showNotification("Tienes " + n + " toma" + (n === 1 ? "" : "s") + " por subir", {
    body: "Ya tienes Wi-Fi. Toca para subirlas a Drive.",
    tag: "subir-tomas",
    renotify: true,
    icon: "assets/icon-192.png",
    badge: "assets/badge-96.png",
    actions: [{action: "subir", title: "Subir tomas"}],
    data: {url: "./?subir=1", subir: true}
  });
}

function revisar(rechazarSinWifi){
  return contarPendientes().then(function(n){
    if(!n) return;
    if(!hayWifi()){
      if(rechazarSinWifi) throw new Error("sin-wifi");   /* Chrome reintenta más tarde */
      return;
    }
    return ventanaVisible().then(function(visible){
      if(visible) return;
      return mostrarAviso(n);
    });
  });
}

self.addEventListener("sync", function(e){
  if(e.tag === "subir-tomas"){ e.waitUntil(revisar(true)); }
});
self.addEventListener("periodicsync", function(e){
  if(e.tag === "tomas-pendientes"){ e.waitUntil(revisar(false)); }
});

self.addEventListener("notificationclick", function(e){
  var d = e.notification.data || {};
  e.notification.close();
  var subir = d.subir !== false;
  var destino = new URL(d.url || "./", self.registration.scope).href;
  e.waitUntil(
    self.clients.matchAll({type: "window", includeUncontrolled: true}).then(function(list){
      for(var i = 0; i < list.length; i++){
        var c = list[i];
        if(c.url.indexOf(self.registration.scope) === 0){
          return c.focus().then(function(w){
            if(subir){ try{ (w || c).postMessage({tipo: "subir"}); }catch(err){} }
          });
        }
      }
      return self.clients.openWindow(destino);
    })
  );
});

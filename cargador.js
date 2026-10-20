'use strict';
/* Carga bajo demanda: cada simulador o clase es un archivo que solo se descarga cuando lo abres.
   Para agregar uno nuevo:
   1) crea su archivo (sim-xxx.js o clase-xxx.js) con una función global  function miSimulador(box){ ...; return function stop(){...}; }
   2) anótalo en ARCHIVO_DE (nombre de la función -> archivo) y, si usa piezas de otros archivos, en DEPENDENCIAS
   3) en curriculo.js escribe  run:lazy('miSimulador')  donde quieras que aparezca en el menú. */
var ARCHIVO_DE = {
  "barreraPrimaria": "sim-barrera-primaria.js",
  "bohrExperimento": "sim-bohr.js",
  "circuitoEnergia": "sim-circuito.js",
  "conveccionCalor": "sim-conveccion.js",
  "daltonExperimento": "sim-dalton.js",
  "dobleRendija": "sim-doble-rendija.js",
  "flujoCalor": "sim-conduccion.js",
  "laboratorioCalor": "sim-laboratorio-calor.js",
  "lineaTiempoAtomica": "sim-linea-atomica.js",
  "presentacionClase1": "clase-6-calor-1.js",
  "presentacionClase5B": "clase-5-electricidad-1.js",
  "presentacionClase5C": "clase-5-electricidad-2.js",
  "presentacionClase6B": "clase-6-calor-2.js",
  "presentacionClase7I": "clase-7-barreras-1.js",
  "presentacionClase7I2": "clase-7-barreras-2.js",
  "presentacionClase7I3": "clase-7-barreras-3.js",
  "presentacionClase7I4": "clase-7-barreras-4.js",
  "presentacionClase8": "clase-8-atomo-1.js",
  "presentacionClase8B": "clase-8-atomo-2.js",
  "presentacionClase8C": "clase-8-atomo-3.js",
  "radiacionCalor": "sim-radiacion.js",
  "rutherfordAtomo": "sim-rutherford.js",
  "rutherfordExperimento": "sim-rutherford.js",
  "simBarrera1": "anim-barreras.js",
  "simBarrera2": "anim-barreras.js",
  "simBarrera3": "anim-barreras.js",
  "simPielHeridas": "anim-barreras.js",
  "temperaturaCalor": "sim-temperatura.js",
  "thomsonExperimento": "sim-thomson.js"
};

/* Archivos que un archivo necesita cargar antes (se resuelven en cadena). */
var DEPENDENCIAS = {
  "anim-atomo3d.js": ["anim-comun.js"],
  "anim-barreras.js": ["anim-comun.js"],
  "atomo-comun.js": ["comun.js"],
  "clase-5-electricidad-1.js": ["presentacion.js","sim-circuito.js"],
  "clase-5-electricidad-2.js": ["presentacion.js"],
  "clase-6-calor-1.js": ["presentacion.js","sim-temperatura.js"],
  "clase-6-calor-2.js": ["presentacion.js","sim-conduccion.js","sim-conveccion.js","sim-laboratorio-calor.js","sim-radiacion.js"],
  "clase-7-barreras-1.js": ["presentacion.js"],
  "clase-7-barreras-2.js": ["presentacion.js"],
  "clase-7-barreras-3.js": ["presentacion.js"],
  "clase-7-barreras-4.js": ["presentacion.js"],
  "clase-8-atomo-1.js": ["presentacion.js","sim-linea-atomica.js"],
  "clase-8-atomo-2.js": ["presentacion.js"],
  "clase-8-atomo-3.js": ["presentacion.js","sim-bohr.js","sim-doble-rendija.js","sim-rutherford.js","sim-thomson.js"],
  "sim-bohr.js": ["atomo-comun.js","comun.js"],
  "sim-circuito.js": ["comun.js"],
  "sim-conveccion.js": ["comun.js"],
  "sim-dalton.js": ["atomo-comun.js","comun.js"],
  "sim-doble-rendija.js": ["atomo-comun.js","comun.js"],
  "sim-linea-atomica.js": ["comun.js"],
  "sim-radiacion.js": ["comun.js"],
  "sim-rutherford.js": ["atomo-comun.js","comun.js"],
  "sim-temperatura.js": ["comun.js"],
  "sim-thomson.js": ["atomo-comun.js","comun.js"]
};

/* Animaciones que una diapositiva pide con data-anim="nombre": en qué archivo viven. */
var ARCHIVO_DE_ANIM = {
  "dosCuerpos": "anim-barreras.js",
  "primeraBarrera": "anim-barreras.js",
  "fagocitosis": "anim-barreras.js",
  "memoria": "anim-barreras.js",
  "atomo3d": "anim-atomo3d.js"
};

var _scripts={};
function cargarScript(src){
  if(_scripts[src]) return _scripts[src];
  _scripts[src]=new Promise(function(ok,fail){
    var s=document.createElement('script'); s.src=src; s.onload=ok;
    s.onerror=function(){ delete _scripts[src]; fail(new Error('No se pudo cargar '+src)); };
    document.head.appendChild(s);
  });
  return _scripts[src];
}
function cargarArchivo(f){
  return Promise.all((DEPENDENCIAS[f]||[]).map(cargarArchivo)).then(function(){ return cargarScript(f); });
}
function cargarArchivos(lista){ return Promise.all((lista||[]).map(cargarArchivo)); }
function lazy(nombre){
  return function(box){
    var stop=null, muerto=false;
    box.innerHTML='<p class="lead" style="padding:24px">Cargando…</p>';
    cargarArchivo(ARCHIVO_DE[nombre]).then(function(){
      if(muerto) return; box.innerHTML=''; stop=window[nombre](box)||null;
    }).catch(function(){
      if(muerto) return; box.innerHTML='<div class="panel">No se pudo cargar este simulador. Revisa la conexión e inténtalo de nuevo.</div>';
    });
    return function(){ muerto=true; if(stop){ try{ stop(); }catch(e){} } };
  };
}

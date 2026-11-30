const formulario = document.getElementById("formulario-fibonacci");
const inputCantidad = document.getElementById("cantidad");
const deslizadorCantidad = document.getElementById("deslizador-cantidad");
const botonLimpiar = document.getElementById("boton-limpiar");
const botonVista = document.getElementById("boton-vista");
const botonCopiar = document.getElementById("boton-copiar");
const botonDescargar = document.getElementById("boton-descargar");
const botonesAtajo = document.querySelectorAll(".boton-atajo");

const botonTema = document.getElementById("boton-tema");
const temaIcono = document.getElementById("tema-icono");
const temaTexto = document.getElementById("tema-texto");

const mensajeError = document.getElementById("mensaje-error");
const estadoInicial = document.getElementById("estado-inicial");
const seccionResultado = document.getElementById("seccion-resultado");
const tituloResultado = document.getElementById("titulo-resultado");
const resumenCantidad = document.getElementById("resumen-cantidad");
const resumenUltimo = document.getElementById("resumen-ultimo");
const resumenSuma = document.getElementById("resumen-suma");
const resumenPhi = document.getElementById("resumen-phi");
const listaNumeros = document.getElementById("lista-numeros");

const bloqueEspiral = document.getElementById("bloque-espiral");
const espiralContenedor = document.getElementById("espiral-contenedor");
const espiralSubtitulo = document.getElementById("espiral-subtitulo");
const espiralNav = document.getElementById("espiral-nav");
const botonEspiralPrev = document.getElementById("boton-espiral-prev");
const botonEspiralNext = document.getElementById("boton-espiral-next");
const botonEspiral = document.getElementById("boton-espiral");
const svgEspiral = document.getElementById("svg-espiral");

const detalleTexto = document.getElementById("detalle-texto");

const MAX_CUADRADOS_ESPIRAL = 11;
const PASO_ESPIRAL = 3;

let ultimaSerie = [];
let ultimaSuma = "0";
let temporizadores = [];
let espiralVisible = true;
let espiralInicio = 1;
let indiceSeleccionado = null;

// Formatea enteros grandes en texto con separador de miles sin perder precisión
function formatearNumero(valorTexto) {
  return String(valorTexto).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

// Etiqueta compacta para que números muy grandes entren cómodos dentro de cada cuadrado
function formatearEtiquetaCuadrado(valorTexto) {
  const texto = String(valorTexto);
  if (texto.length <= 6) {
    return formatearNumero(texto);
  }
  const exponente = texto.length - 1;
  return texto[0] + "," + texto.slice(1, 3) + "e" + exponente;
}

// Calcula la razón áurea F(n) / F(n-1) usando BigInt para no perder precisión
function calcularRazonAurea(numeros) {
  if (numeros.length < 3) return null;
  const anterior = BigInt(numeros[numeros.length - 2]);
  const ultimo = BigInt(numeros[numeros.length - 1]);
  if (anterior === 0n) return null;

  const escala = 100000000n;
  const cociente = (ultimo * escala) / anterior;
  const entero = cociente / escala;
  const decimales = (cociente % escala).toString().padStart(8, "0");
  return entero.toString() + "." + decimales;
}

// --- Modo día / noche ---
function aplicarTema(tema) {
  if (tema === "noche") {
    document.documentElement.setAttribute("data-tema", "noche");
    temaIcono.textContent = "☀️";
    temaTexto.textContent = "Modo papel";
  } else {
    document.documentElement.removeAttribute("data-tema");
    temaIcono.textContent = "🌙";
    temaTexto.textContent = "Modo noche";
  }
}

function leerTemaGuardado() {
  try {
    return localStorage.getItem("fibonacci-tema");
  } catch (e) {
    return null;
  }
}

function guardarTema(tema) {
  try {
    localStorage.setItem("fibonacci-tema", tema);
  } catch (e) {
    // Si el navegador restringe localStorage al abrir el archivo localmente, lo ignoramos
  }
}

if (leerTemaGuardado() === "noche") {
  aplicarTema("noche");
}

botonTema.addEventListener("click", function () {
  const esNoche = document.documentElement.getAttribute("data-tema") === "noche";
  const nuevoTema = esNoche ? "dia" : "noche";
  aplicarTema(nuevoTema);
  guardarTema(nuevoTema);
});

// --- Sincronización entre input numérico y deslizador ---
inputCantidad.addEventListener("input", function () {
  const valor = parseInt(inputCantidad.value, 10);
  if (!isNaN(valor) && valor >= 1 && valor <= MAX_CANTIDAD) {
    deslizadorCantidad.value = String(valor);
  }
});

deslizadorCantidad.addEventListener("input", function () {
  inputCantidad.value = deslizadorCantidad.value;
});

deslizadorCantidad.addEventListener("change", function () {
  generarFibonacci(deslizadorCantidad.value);
});

// Cancela los números pendientes si el usuario genera otra serie o limpia
function cancelarAnimacion() {
  temporizadores.forEach(function (id) {
    clearTimeout(id);
  });
  temporizadores = [];
}

// Cuando se envía el formulario, calculamos la serie usando fibonacci.js
formulario.addEventListener("submit", function (evento) {
  evento.preventDefault();
  generarFibonacci(inputCantidad.value);
});

// Botones de prueba rápida
botonesAtajo.forEach(function (boton) {
  boton.addEventListener("click", function () {
    const valor = boton.getAttribute("data-valor");
    inputCantidad.value = valor;
    deslizadorCantidad.value = valor;
    generarFibonacci(valor);
  });
});

// Botón limpiar
botonLimpiar.addEventListener("click", function () {
  cancelarAnimacion();
  inputCantidad.value = "";
  deslizadorCantidad.value = "10";
  ultimaSerie = [];
  ultimaSuma = "0";
  espiralInicio = 1;
  indiceSeleccionado = null;
  ocultarError();
  seccionResultado.classList.add("oculto");
  estadoInicial.classList.remove("oculto");
  listaNumeros.innerHTML = "";
  svgEspiral.innerHTML = "";
  espiralNav.classList.add("oculto");
  detalleTexto.textContent = "Hacé clic en cualquier número de abajo para ver qué dos términos lo formaron.";
  inputCantidad.focus();
});

// Botón alternar entre tarjetas y lista numerada
botonVista.addEventListener("click", function () {
  const esLista = listaNumeros.classList.toggle("vista-lista");
  botonVista.textContent = esLista ? "Vista tarjetas" : "Vista lista";
});

// Botón mostrar / ocultar espiral
botonEspiral.addEventListener("click", function () {
  espiralVisible = !espiralVisible;
  espiralContenedor.classList.toggle("oculto", !espiralVisible);
  botonEspiral.textContent = espiralVisible ? "Ocultar" : "Mostrar";
});

// Controles para recorrer términos más grandes en la espiral
botonEspiralPrev.addEventListener("click", function () {
  if (ultimaSerie.length < 3) return;
  dibujarEspiralAurea(ultimaSerie, Math.max(1, espiralInicio - PASO_ESPIRAL));
});

botonEspiralNext.addEventListener("click", function () {
  if (ultimaSerie.length < 3) return;
  const maxInicio = Math.max(1, ultimaSerie.length - MAX_CUADRADOS_ESPIRAL);
  dibujarEspiralAurea(ultimaSerie, Math.min(maxInicio, espiralInicio + PASO_ESPIRAL));
});

// Copia texto al portapapeles con respaldo compatible con apertura local (file://)
function copiarAlPortapapeles(texto) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    return navigator.clipboard.writeText(texto).catch(function () {
      return copiarConTextarea(texto);
    });
  }
  return copiarConTextarea(texto);
}

function copiarConTextarea(texto) {
  return new Promise(function (resolve, reject) {
    const area = document.createElement("textarea");
    area.value = texto;
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    try {
      document.execCommand("copy");
      resolve();
    } catch (e) {
      reject(e);
    } finally {
      document.body.removeChild(area);
    }
  });
}

// Botón copiar serie al portapapeles
botonCopiar.addEventListener("click", function () {
  if (ultimaSerie.length === 0) return;

  const texto = ultimaSerie.join(", ");
  copiarAlPortapapeles(texto).then(function () {
    const textoOriginal = botonCopiar.textContent;
    botonCopiar.textContent = "¡Copiado!";
    setTimeout(function () {
      botonCopiar.textContent = textoOriginal;
    }, 1500);
  });
});

// Botón descargar resultado como archivo .txt
botonDescargar.addEventListener("click", function () {
  if (ultimaSerie.length === 0) return;

  const lineas = ultimaSerie.map(function (numero, indice) {
    return "#" + (indice + 1) + ": " + numero;
  });

  const contenido =
    "Serie de Fibonacci (" + ultimaSerie.length + " números)\n" +
    "----------------------------------------\n" +
    lineas.join("\n") +
    "\n----------------------------------------\n" +
    "Suma total: " + ultimaSuma + "\n";

  const archivo = new Blob([contenido], { type: "text/plain;charset=utf-8" });
  const enlace = document.createElement("a");
  enlace.href = URL.createObjectURL(archivo);
  enlace.download = "serie-fibonacci.txt";
  enlace.click();
  URL.revokeObjectURL(enlace.href);
});

// Valida la entrada y llama directamente a las funciones de fibonacci.js
function generarFibonacci(valorEntrada) {
  cancelarAnimacion();
  ocultarError();

  const texto = String(valorEntrada).trim();
  if (texto === "") {
    mostrarError("Por favor, ingresá una cantidad.");
    seccionResultado.classList.add("oculto");
    estadoInicial.classList.remove("oculto");
    return;
  }

  if (!/^-?\d+$/.test(texto)) {
    mostrarError("Tenés que ingresar un número entero válido.");
    seccionResultado.classList.add("oculto");
    estadoInicial.classList.remove("oculto");
    return;
  }

  try {
    const cantidad = Number(texto);
    const serie = calcularSerie(cantidad);
    const sumaTotal = calcularSuma(serie);

    const numerosTexto = serie.map(function (numero) {
      return numero.toString();
    });

    mostrarResultado(numerosTexto, sumaTotal.toString());
  } catch (error) {
    mostrarError(error.message || "Ocurrió un error al calcular la serie.");
    seccionResultado.classList.add("oculto");
    estadoInicial.classList.remove("oculto");
  }
}

function actualizarResaltadoEspiral() {
  const cuadrados = svgEspiral.querySelectorAll(".cuadrado-fib");
  cuadrados.forEach(function (el) {
    el.classList.toggle("activo", Number(el.getAttribute("data-indice")) === indiceSeleccionado);
  });
}

// Resalta un término y los dos términos anteriores que lo sumaron
function seleccionarIndice(indice) {
  indiceSeleccionado = indice;

  const tarjetas = listaNumeros.querySelectorAll(".item-numero");
  tarjetas.forEach(function (el) {
    el.classList.remove("seleccionado", "sumando-a", "sumando-b");
  });

  // Si el término seleccionado está fuera de la ventana actual de la espiral, la movemos para mostrarlo
  if (indice >= 1 && ultimaSerie.length >= 3) {
    const espiralFinActual = Math.min(ultimaSerie.length - 1, espiralInicio + MAX_CUADRADOS_ESPIRAL - 1);
    if (indice < espiralInicio || indice > espiralFinActual) {
      const maxInicio = Math.max(1, ultimaSerie.length - MAX_CUADRADOS_ESPIRAL);
      const nuevoInicio = Math.max(1, Math.min(maxInicio, indice - MAX_CUADRADOS_ESPIRAL + 1));
      dibujarEspiralAurea(ultimaSerie, nuevoInicio);
    }
  }

  actualizarResaltadoEspiral();

  const tarjetaActual = listaNumeros.querySelector('.item-numero[data-indice="' + indice + '"]');
  if (tarjetaActual) {
    tarjetaActual.classList.add("seleccionado");
  }

  const valorActual = formatearNumero(ultimaSerie[indice]);

  if (indice === 0 || indice === 1) {
    detalleTexto.innerHTML =
      "El término <code class='resultado-sel'>#" + (indice + 1) + " (" + valorActual + ")</code> es una de las dos semillas iniciales con las que arranca toda la serie.";
    return;
  }

  const tarjetaA = listaNumeros.querySelector('.item-numero[data-indice="' + (indice - 2) + '"]');
  const tarjetaB = listaNumeros.querySelector('.item-numero[data-indice="' + (indice - 1) + '"]');
  if (tarjetaA) tarjetaA.classList.add("sumando-a");
  if (tarjetaB) tarjetaB.classList.add("sumando-b");

  const valA = formatearNumero(ultimaSerie[indice - 2]);
  const valB = formatearNumero(ultimaSerie[indice - 1]);

  detalleTexto.innerHTML =
    "El término <code class='resultado-sel'>#" + (indice + 1) + " = " + valorActual + "</code> nace de sumar " +
    "<code class='sumando-a'>#" + (indice - 1) + " (" + valA + ")</code> + " +
    "<code class='sumando-b'>#" + indice + " (" + valB + ")</code>.";
}

// Dibuja los cuadrados y la espiral áurea en SVG (con ventana deslizable para recorrer hasta el término #90)
function dibujarEspiralAurea(numeros, inicioDeseado) {
  if (numeros.length < 3) {
    bloqueEspiral.classList.add("oculto");
    espiralNav.classList.add("oculto");
    svgEspiral.innerHTML = "";
    return;
  }

  const maxInicio = Math.max(1, numeros.length - MAX_CUADRADOS_ESPIRAL);
  const inicio = Math.max(1, Math.min(inicioDeseado || 1, maxInicio));
  const fin = Math.min(numeros.length - 1, inicio + MAX_CUADRADOS_ESPIRAL - 1);
  espiralInicio = inicio;

  bloqueEspiral.classList.remove("oculto");

  const necesitaNavegacion = numeros.length - 1 > MAX_CUADRADOS_ESPIRAL;
  espiralNav.classList.toggle("oculto", !necesitaNavegacion);
  botonEspiralPrev.disabled = inicio <= 1;
  botonEspiralNext.disabled = fin >= numeros.length - 1;

  if (necesitaNavegacion) {
    espiralSubtitulo.textContent =
      "Mostrando del #" + (inicio + 1) + " al #" + (fin + 1) + " de " + numeros.length + ". Usá Anterior / Siguiente o tocá cualquier número de abajo.";
  } else {
    espiralSubtitulo.textContent =
      "Cada cuadrado tiene el tamaño exacto de un término (del #" + (inicio + 1) + " al #" + (fin + 1) + "). Hacé clic en uno para inspeccionarlo.";
  }

  // Normalizamos los lados usando BigInt para mantener precisión geométrica incluso en el término #90
  const maxValor = BigInt(numeros[fin]);
  function escalarLado(valorTexto) {
    return Number((BigInt(valorTexto) * 1000000n) / maxValor) / 1000;
  }

  const colores = ["var(--sq-1)", "var(--sq-2)", "var(--sq-3)", "var(--sq-4)"];
  const cuadrados = [];

  let minX = 0;
  let minY = 0;
  let maxX = 0;
  let maxY = 0;
  let bloquePrevios = null;

  // Si la ventana no arranca en #2, resumimos los términos anteriores en un rectángulo áureo exacto
  if (inicio > 1) {
    const dirPrimero = (inicio - 1) % 4;
    const ladoActual = escalarLado(numeros[inicio]);
    const ladoAnterior = escalarLado(numeros[inicio - 1]);

    if (dirPrimero === 1 || dirPrimero === 3) {
      maxX = ladoActual;
      maxY = ladoAnterior;
    } else {
      maxX = ladoAnterior;
      maxY = ladoActual;
    }

    bloquePrevios = { x: 0, y: 0, w: maxX, h: maxY };
  }

  // Ubicamos cada cuadrado en espiral antihoraria (abajo, derecha, arriba, izquierda)
  for (let k = inicio; k <= fin; k++) {
    const s = escalarLado(numeros[k]);
    const dir = (k - 1) % 4;
    let x = 0;
    let y = 0;

    if (k === 1) {
      x = 0;
      y = 0;
      minX = 0;
      minY = 0;
      maxX = s;
      maxY = s;
    } else if (dir === 1) {
      // Abajo
      x = minX;
      y = maxY;
      maxY += s;
    } else if (dir === 2) {
      // Derecha
      x = maxX;
      y = minY;
      maxX += s;
    } else if (dir === 3) {
      // Arriba
      x = minX;
      y = minY - s;
      minY -= s;
    } else {
      // Izquierda
      x = minX - s;
      y = minY;
      minX -= s;
    }

    cuadrados.push({
      x: x,
      y: y,
      s: s,
      dir: dir,
      indiceOriginal: k,
      valorTexto: numeros[k],
      color: colores[(k - 1) % colores.length]
    });
  }

  const ancho = maxX - minX;
  const alto = maxY - minY;
  const margen = Math.max(ancho, alto) * 0.06;

  svgEspiral.innerHTML = "";
  svgEspiral.setAttribute(
    "viewBox",
    (minX - margen) + " " + (minY - margen) + " " + (ancho + margen * 2) + " " + (alto + margen * 2)
  );

  const ns = "http://www.w3.org/2000/svg";
  const grupoCuadrados = document.createElementNS(ns, "g");

  if (bloquePrevios) {
    const rectPrev = document.createElementNS(ns, "rect");
    rectPrev.setAttribute("x", bloquePrevios.x);
    rectPrev.setAttribute("y", bloquePrevios.y);
    rectPrev.setAttribute("width", bloquePrevios.w);
    rectPrev.setAttribute("height", bloquePrevios.h);
    rectPrev.setAttribute("class", "cuadrado-previos");

    const tituloPrev = document.createElementNS(ns, "title");
    tituloPrev.textContent = "Términos anteriores (#2 a #" + inicio + "). Hacé clic para retroceder.";
    rectPrev.appendChild(tituloPrev);

    rectPrev.addEventListener("click", function () {
      dibujarEspiralAurea(ultimaSerie, Math.max(1, espiralInicio - PASO_ESPIRAL));
    });

    grupoCuadrados.appendChild(rectPrev);
  }

  const caminoPartes = [];

  cuadrados.forEach(function (c, i) {
    const rect = document.createElementNS(ns, "rect");
    rect.setAttribute("x", c.x);
    rect.setAttribute("y", c.y);
    rect.setAttribute("width", c.s);
    rect.setAttribute("height", c.s);
    rect.setAttribute("fill", c.color);
    rect.setAttribute("class", "cuadrado-fib");
    rect.setAttribute("data-indice", c.indiceOriginal);

    const tituloSvg = document.createElementNS(ns, "title");
    tituloSvg.textContent = "#" + (c.indiceOriginal + 1) + ": " + formatearNumero(c.valorTexto);
    rect.appendChild(tituloSvg);

    rect.addEventListener("click", function () {
      seleccionarIndice(c.indiceOriginal);
    });

    grupoCuadrados.appendChild(rect);

    // Etiqueta numérica solo si el cuadrado es suficientemente grande en relación al total
    if (c.s / Math.max(ancho, alto) >= 0.085) {
      const textoEtiqueta = formatearEtiquetaCuadrado(c.valorTexto);
      const tamBase = Math.max(c.s * 0.27, Math.max(ancho, alto) * 0.022);
      const tamAjustado = Math.min(tamBase, (c.s * 1.35) / Math.max(textoEtiqueta.length, 2));

      const etiqueta = document.createElementNS(ns, "text");
      etiqueta.setAttribute("x", c.x + c.s / 2);
      etiqueta.setAttribute("y", c.y + c.s / 2);
      etiqueta.setAttribute("text-anchor", "middle");
      etiqueta.setAttribute("dominant-baseline", "central");
      etiqueta.setAttribute("font-size", tamAjustado);
      etiqueta.setAttribute("class", "etiqueta-cuadrado");
      etiqueta.textContent = textoEtiqueta;
      grupoCuadrados.appendChild(etiqueta);
    }

    // Cuarto de círculo continuo conectado con el siguiente cuadrado
    let sx, sy, ex, ey;
    if (c.dir === 0) {
      sx = c.x + c.s;
      sy = c.y;
      ex = c.x;
      ey = c.y + c.s;
    } else if (c.dir === 1) {
      sx = c.x;
      sy = c.y;
      ex = c.x + c.s;
      ey = c.y + c.s;
    } else if (c.dir === 2) {
      sx = c.x;
      sy = c.y + c.s;
      ex = c.x + c.s;
      ey = c.y;
    } else {
      sx = c.x + c.s;
      sy = c.y + c.s;
      ex = c.x;
      ey = c.y;
    }

    if (i === 0) {
      caminoPartes.push("M " + sx + " " + sy);
    }
    caminoPartes.push("A " + c.s + " " + c.s + " 0 0 0 " + ex + " " + ey);
  });

  svgEspiral.appendChild(grupoCuadrados);

  const espiral = document.createElementNS(ns, "path");
  espiral.setAttribute("d", caminoPartes.join(" "));
  espiral.setAttribute("class", "trazo-espiral");
  svgEspiral.appendChild(espiral);

  // Calculamos la longitud real del trazo para animarlo suavemente
  const longitud = espiral.getTotalLength();
  espiral.style.strokeDasharray = longitud;
  espiral.style.strokeDashoffset = longitud;

  actualizarResaltadoEspiral();
}

function mostrarResultado(numeros, suma) {
  cancelarAnimacion();
  ultimaSerie = numeros;
  ultimaSuma = suma;
  indiceSeleccionado = null;
  listaNumeros.innerHTML = "";
  estadoInicial.classList.add("oculto");
  seccionResultado.classList.remove("oculto");

  resumenCantidad.textContent = numeros.length;
  resumenUltimo.textContent = formatearNumero(numeros[numeros.length - 1]);
  resumenSuma.textContent = formatearNumero(suma);

  const phi = calcularRazonAurea(numeros);
  resumenPhi.textContent = phi ? "≈ " + phi : "Requiere 3+";

  detalleTexto.textContent = "Hacé clic en cualquier número de abajo para ver qué dos términos lo formaron.";

  dibujarEspiralAurea(numeros, 1);

  // Ajustamos el ritmo según la cantidad para que se sienta fluido y no demasiado lento
  let pausaMs = 95;
  if (numeros.length > 40) {
    pausaMs = 30;
  } else if (numeros.length > 15) {
    pausaMs = 55;
  }

  const etiqueta = numeros.length === 1 ? "1 número generado" : numeros.length + " números generados";
  tituloResultado.textContent = "Resultado · " + etiqueta;

  numeros.forEach(function (numero, indice) {
    const id = setTimeout(function () {
      const tarjeta = document.createElement("button");
      tarjeta.type = "button";
      tarjeta.className = "item-numero entrando";
      tarjeta.setAttribute("data-indice", indice);

      const posicion = document.createElement("span");
      posicion.className = "posicion";
      posicion.textContent = "#" + (indice + 1);

      const valor = document.createElement("span");
      valor.className = "valor";
      valor.textContent = formatearNumero(numero);

      tarjeta.appendChild(posicion);
      tarjeta.appendChild(valor);

      tarjeta.addEventListener("click", function () {
        seleccionarIndice(indice);
      });

      tarjeta.addEventListener("animationend", function () {
        tarjeta.classList.remove("entrando");
      });

      listaNumeros.appendChild(tarjeta);
    }, indice * pausaMs);

    temporizadores.push(id);
  });
}

function mostrarError(texto) {
  mensajeError.textContent = texto;
  mensajeError.classList.remove("oculto");
}

function ocultarError() {
  mensajeError.textContent = "";
  mensajeError.classList.add("oculto");
}

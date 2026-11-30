# Documentación de `fibonacci.js`

Este documento explica paso a paso cómo funciona `fibonacci.js`, el archivo que concentra **toda la lógica matemática** de la serie de Fibonacci.

Está pensado para que puedas entender y explicar fácilmente el algoritmo sin mezclar nada de HTML ni CSS.

---

## 1. ¿Por qué la lógica está en su propio archivo?

`fibonacci.js` solo hace cuentas: no toca botones, ni colores, ni la pantalla. Todo lo visual vive aparte en `app.js`, `index.html` y `styles.css`.

Separar la lógica así (principio de **separación de responsabilidades**) tiene tres ventajas:
- Podés mostrar y explicar el algoritmo en un archivo corto de menos de 40 líneas.
- El código es fácil de leer y verificar.
- Si cambia la interfaz, la lógica no se toca.

---

## 2. ¿Qué es la serie de Fibonacci?

Es una secuencia que arranca con **`0`** y **`1`**, y cada número nuevo se calcula **sumando los dos anteriores**:

```text
0, 1, 1, 2, 3, 5, 8, 13, 21, 34, ...
```

- `0 + 1 = 1`
- `1 + 1 = 2`
- `1 + 2 = 3`
- `2 + 3 = 5`
- `3 + 5 = 8`

---

## 3. Código completo de `fibonacci.js`

```javascript
const MAX_CANTIDAD = 90;

function calcularSerie(cantidad) {
  if (!Number.isInteger(cantidad) || cantidad <= 0 || cantidad > MAX_CANTIDAD) {
    throw new Error("La cantidad debe estar entre 1 y " + MAX_CANTIDAD + ".");
  }

  const serie = [];
  let primero = 0n;
  let segundo = 1n;

  for (let i = 0; i < cantidad; i++) {
    serie.push(primero);

    const siguiente = primero + segundo;
    primero = segundo;
    segundo = siguiente;
  }

  return serie;
}

function calcularSuma(serie) {
  let suma = 0n;

  for (let i = 0; i < serie.length; i++) {
    suma += serie[i];
  }

  return suma;
}
```

---

## 4. ¿Por qué `0n` y `1n` llevan una `n` al final? (`BigInt`)

En JavaScript, los números comunes (`Number`) solo guardan enteros exactos hasta `9.007.199.254.740.991` (unos 16 dígitos).

Como Fibonacci crece muy rápido, a partir del término `#79` ya superamos ese límite y un número común empezaría a redondear mal los últimos dígitos.

Al escribir `0n` y `1n`, usamos **`BigInt`** (enteros grandes de precisión exacta), que permite sumar números enormes —como el término `#90`: `1.779.979.416.004.714.189`— sin ningún error.

---

## 5. Función `calcularSerie(cantidad)` paso a paso

### 1. Validación de entrada
```javascript
if (!Number.isInteger(cantidad) || cantidad <= 0 || cantidad > MAX_CANTIDAD) {
  throw new Error("La cantidad debe estar entre 1 y " + MAX_CANTIDAD + ".");
}
```
Controla que `cantidad` sea un número entero entre `1` y `90`. Si no lo es, detiene la función lanzando un error con un mensaje claro para el usuario.

### 2. Variables iniciales
```javascript
const serie = [];
let primero = 0n;
let segundo = 1n;
```
- `serie`: arreglo vacío donde vamos guardando cada número que generamos.
- `primero`: el número actual de la secuencia (arranca en `0`).
- `segundo`: el número siguiente (arranca en `1`).

### 3. Bucle `for`
```javascript
for (let i = 0; i < cantidad; i++) {
  serie.push(primero);

  const siguiente = primero + segundo;
  primero = segundo;
  segundo = siguiente;
}
```
En cada vuelta:
1. **`serie.push(primero)`**: agrega el número actual al final de la lista.
2. **`const siguiente = primero + segundo`**: calcula el próximo término sumando los dos actuales.
3. **`primero = segundo`** y **`segundo = siguiente`**: avanza un paso para preparar la siguiente vuelta.

### Ejemplo paso a paso (`cantidad = 5`)

| Vuelta (`i`) | Valor guardado (`primero`) | `siguiente` (`primero + segundo`) | Nuevo `primero` | Nuevo `segundo` | Estado de `serie` |
| :---: | :---: | :---: | :---: | :---: | :--- |
| `0` | `0` | `0 + 1 = 1` | `1` | `1` | `[0]` |
| `1` | `1` | `1 + 1 = 2` | `1` | `2` | `[0, 1]` |
| `2` | `1` | `1 + 2 = 3` | `2` | `3` | `[0, 1, 1]` |
| `3` | `2` | `2 + 3 = 5` | `3` | `5` | `[0, 1, 1, 2]` |
| `4` | `3` | `3 + 5 = 8` | `5` | `8` | `[0, 1, 1, 2, 3]` |

Al terminar el bucle, `return serie` devuelve `[0n, 1n, 1n, 2n, 3n]`.

---

## 6. Función `calcularSuma(serie)` paso a paso

```javascript
function calcularSuma(serie) {
  let suma = 0n;

  for (let i = 0; i < serie.length; i++) {
    suma += serie[i];
  }

  return suma;
}
```

Usa el patrón **acumulador**:
1. Empieza con `suma = 0n`.
2. Recorre cada elemento de `serie` desde la posición `0` hasta el final (`serie.length - 1`).
3. Suma cada elemento a `suma` (`suma += serie[i]` equivale a `suma = suma + serie[i]`).
4. Devuelve el total acumulado.

### Ejemplo con `[0, 1, 1, 2, 3]`
- `0 + 0 = 0`
- `0 + 1 = 1`
- `1 + 1 = 2`
- `2 + 2 = 4`
- `4 + 3 = 7` → devuelve **`7`**

---

## 7. Resumen rápido para explicar en voz alta

> *"La lógica está separada en `fibonacci.js` y tiene solo dos funciones. En `calcularSerie` primero valido que la cantidad esté entre 1 y 90. Después arranco con un arreglo vacío y dos variables: `primero = 0` y `segundo = 1`. En un bucle `for` que se repite `cantidad` veces, guardo `primero` en el arreglo, calculo el siguiente sumando `primero + segundo` y corro los valores hacia adelante. Uso `BigInt` (`0n` y `1n`) para que los números grandes no pierdan precisión. Por último, `calcularSuma` recorre el arreglo con un acumulador para obtener la suma total."*

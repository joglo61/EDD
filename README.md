# EDD

Estructuras de Datos interactivo, dos cortes: primero (unidades 02 a 06) y segundo (unidades 07 a 12).

Página en vivo: https://edd-unal.vercel.app

## Estructura

```
index.html          esqueleto de la página
css/styles.css      estilos
js/utils.js         utilidades, progreso y resaltado de código
js/contenido.js     teoría de las unidades, resumen e inicio
js/quiz.js          quices y simulacro
js/simuladores.js   simuladores de la teoría
js/ejemplos.js       ejemplos interactivos por tema
js/ejemplos2.js      simuladores del segundo corte: ABB, AVL, hashing, cumpleaños y conjuntos
js/contenido2.js     unidades 07 a 09, quiz, pistas y resumen del segundo corte
js/contenido3.js     unidades 10 (hashing, suma S, diccionarios), 11 (grafos) y 12 (árboles de prefijos) con su quiz y pistas
js/lineas2.js        código explicado línea a línea del segundo corte
js/practica2.js      Nivel 1 y Nivel 2 del segundo corte (rutas #q1 y #q2)
js/codigo2.js        retos de código del segundo corte
js/ayuda2.js         Antes de programar y fichas del segundo corte
js/parciales2.js     segundos parciales 2022-2 a 2025-2: pruebas de escritorio, AVL, montículo, tries y puntos de código
js/lineas.js        código explicado línea a línea
js/practica.js      Nivel 1 y Nivel 2
js/editor.js        editor de código (CodeMirror 6 empaquetado; fuente en tools/editor-src.js)
js/ayuda.js         Antes de programar, Estoy atascado y fichas de conceptos
js/codigo.js        punto de código y juez de Python (Pyodide)
js/arboles.js       diseñador de árboles binarios
js/parcial.js       modo parcial: simulacro aleatorio con cronómetro y sin ayudas
js/app.js           navegación y rutas
pyodide/            copia de Python (Pyodide 0.26.4) de respaldo
```

Los scripts se cargan en ese orden y comparten variables globales. No cambies el orden en `index.html`.

## Juez de Python

Carga Pyodide 0.26.4 en este orden: jsDelivr, unpkg y, si ambos fallan, la copia de `pyodide/`.

## Probar en local

Abre `index.html` en el navegador, o usa la extensión Live Server de VS Code.

## Publicar

Cada push a `main` lo publica Vercel automáticamente.

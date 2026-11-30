# EDD

Estructuras de Datos interactivo, primer corte (unidades 02 a 06).

Página en vivo: https://edd-unal.vercel.app

## Estructura

```
index.html          esqueleto de la página
css/styles.css      estilos
js/utils.js         utilidades, progreso y resaltado tipo Dracula
js/contenido.js     teoría de las unidades, resumen e inicio
js/quiz.js          quices y simulacro
js/simuladores.js   simuladores de la teoría
js/lineas.js        código explicado línea a línea
js/practica.js      Nivel 1 y Nivel 2
js/codigo.js        punto de código y juez de Python (Pyodide)
js/arboles.js       diseñador de árboles binarios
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

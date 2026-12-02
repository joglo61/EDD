/* ============ Contenido ============ */
const UNITS = [
{
id:'u02', num:'02', title:'Arreglos', short:'Arreglos estáticos',
lead:'Un arreglo homogéneo indexa en [[O(1)]] porque sus elementos son del mismo tipo y están en memoria contigua. Insertar o borrar en medio cuesta [[O(N)]].',
body: () => `
<h2>1. Arreglos homogéneos</h2>
<p>Tienen tres características:</p>
<ol><li>Todos los elementos son del <b>mismo tipo</b>.</li><li>Están en <b>posiciones consecutivas de memoria</b>.</li><li>Se acceden por <b>índice, empezando en 0</b>.</li></ol>
<p>Además de los elementos se guardan 3 datos: <b>dirección de inicio</b> (<code>dir</code>), <b>longitud</b> (<code>size</code>) y <b>tipo</b> (<code>type</code>).</p>
<h3>Indexación [[O(1)]]</h3>
<p>La dirección del elemento i se calcula con una fórmula, sin recorrer nada:</p>
${code(`indexacion(X, i):
    if i < 0 OR i >= X.size: return ERROR
    else: return dir + (i * sizeOf(type))`)}
<p>Ejemplo: A = (10, 20, 30, 40, 50, 60), enteros de 4 bytes, <code>dir</code> = 100. El índice 3 está en 100 + 3·4 = 112. El costo no depende de N.</p>
<h3>Modificación [[O(1)]]</h3>
<p>Indexar [[O(1)]] + cambiar el valor [[O(1)]].</p>
<h3>Búsqueda lineal [[O(N)]]</h3>
${code(`busquedaLineal(X, e):
    i = 0
    while i < N:
        if X[i] = e: return True
        i += 1
    return False`)}
<p>Conteo: f(N) = 1 + 2N + 1 → [[O(N)]].</p>

<h2>2. Arreglos heterogéneos (tuplas de Python)</h2>
<p>Guardan elementos de <b>tipos distintos</b>: <code>B = (10, 'manzana', 3.14159)</code>. Como cada elemento ocupa un tamaño distinto, la fórmula <code>dir + i·sizeOf</code> ya no sirve. Se guarda información extra:</p>
<ul><li><code>dirs_B</code>: la dirección de cada elemento (las direcciones sí tienen tamaño fijo).</li><li><code>types_B</code>: el tipo de cada elemento.</li></ul>
${tbl(['Operación','Costo','Por qué'],[
['Indexación','[[O(1)]]','Dirección en O(1) + elemento en O(1)'],
['Modificación','No permitida','Las tuplas son <b>inmutables</b>; simularla con slicing + concatenación es [[O(N)]]'],
['Búsqueda','[[O(N)]]','N indexaciones']])}

<h2>3. Inserción (teórica)</h2>
<p>Un arreglo estático tiene tamaño fijo, y en Python la tupla es inmutable: <b>no permite insertar</b>. Aun así se analiza el costo.</p>
${tbl(['Caso','Qué pasa','Costo'],[
['Al final, memoria contigua libre','Se reserva el espacio, se guarda y se aumenta <code>size</code>','[[O(1)]]'],
['Al final, memoria contigua ocupada','Buscar espacio, reservarlo y <b>mudar</b> los N elementos (no puede quedar partido)','[[O(N)]]'],
['En un índice i (en medio)','Mudar todo, o correr hasta N/2 elementos una posición','[[O(N)]]']])}

<h2>4. Borrado (teórico)</h2>
${tbl(['Caso','Qué cambia','Costo'],[
['Último elemento','Solo <code>size</code> (se libera la memoria del último)','[[O(1)]]'],
['Primer elemento','<code>size</code> y <code>dir</code> (dir aumenta en sizeOf(type))','[[O(1)]]'],
['Índice i en medio','Correr los de la derecha a la izquierda, o los de la izquierda a la derecha y cambiar <code>dir</code> (lo más eficiente)','[[O(N)]]']])}

${LAB_ARR()}

<h2>5. Tabla resumen</h2>
${tbl(['Estructura','Indexación','Modificación','Inserción','Borrado','Búsqueda'],[
['Arreglo homogéneo','[[O(1)]]','[[O(1)]]','[[O(N)]] si se pudiera','[[O(N)]] si se pudiera','[[O(N)]]'],
['Arreglo heterogéneo (tupla)','[[O(1)]]','[[O(N)]] slicing + concat.','[[O(N)]] slicing + concat.','[[O(N)]] slicing + concat.','[[O(N)]]']])}

<h2>6. Práctica en Python</h2>
${code(`a = (7, 13, 24, 5, 36)
b = tuple((2, 11, 9))
print(a[3])     # 5
print(b[-1])    # 9   (los negativos cuentan desde el final)
print(len(b))   # 3
print(a[5])     # Error: índice fuera de rango
print(b[-4])    # Error: índice fuera de rango (válidos: -1, -2, -3)
b[0] = 20       # Error: las tuplas son inmutables
print(24 in a)  # True  (búsqueda lineal)

a = a[:3] + (32,) + a[3:]   # (7, 13, 24, 32, 5, 36)   insertar
a = a[:1] + a[2:]           # (7, 24, 32, 5, 36)       borrar índice 1
a = a[:2] + (8,) + a[3:]    # (7, 24, 8, 5, 36)        modificar índice 2`)}
<div class="note"><p><code>(32,)</code> lleva coma. <code>(32)</code> es solo el entero 32 entre paréntesis y la concatenación fallaría.</p></div>
<p>Ejemplo de aplicación: contar pares e impares.</p>
${code(`c = tuple(map(int, input().split()))
N = len(c)
p = 0
for elm in c:
    if elm % 2 == 0:
        p += 1
print('hay', p, 'pares y', N-p, 'impares')`)}
<p><code>split()</code> parte el texto por espacios, <code>map(int, …)</code> convierte cada pedazo a entero y <code>tuple(…)</code> lo guarda en una tupla.</p>
`,
quiz:[
{q:'¿Por qué la indexación en un arreglo homogéneo es O(1)?', o:['Porque el arreglo siempre está ordenado','Porque la dirección se calcula como dir + i·sizeOf(type), sin recorrer','Porque se usa búsqueda binaria','Porque el arreglo guarda un apuntador a cada elemento'], a:1, w:'Al ser todos del mismo tipo y contiguos, basta una multiplicación y una suma para hallar la dirección.'},
{q:'Un arreglo de enteros de 4 bytes empieza en la dirección 100. ¿En qué dirección empieza el elemento de índice 5?', o:['105','124','120','125'], a:2, w:'100 + 5·4 = 120.'},
{q:'b = tuple((2, 11, 9)). ¿Qué produce print(b[-4])?', o:['2','9','None','Error: índice fuera de rango'], a:3, w:'Con 3 elementos, los índices negativos válidos son −1, −2 y −3.'},
{q:'Teóricamente, ¿cuánto cuesta borrar el PRIMER elemento de un arreglo?', o:['O(1): se reduce size y se aumenta dir','O(N): hay que correr todos los elementos','O(log N)','O(N²)'], a:0, w:'Basta mover la dirección de inicio una posición y reducir el tamaño.'},
{q:'Se inserta al final de un arreglo y la memoria contigua está ocupada. ¿Cuánto cuesta?', o:['O(1)','O(log N)','O(N), porque hay que mudar todo el arreglo','No es posible en ningún caso'], a:2, w:'Buscar y reservar espacio es O(1), pero copiar los N elementos al nuevo sitio es O(N).'},
{q:'¿Qué información extra necesita un arreglo heterogéneo para indexar en O(1)?', o:['Un arreglo con las direcciones y otro con los tipos de cada elemento','El arreglo ordenado','Un apuntador al siguiente elemento','Nada adicional'], a:0, w:'dirs_B y types_B: las direcciones sí tienen tamaño fijo, así que se indexan en O(1).'},
{q:'a = (7, 13, 24, 5, 36); a = a[:2] + (8,) + a[3:]. ¿Cómo queda a?', o:['(7, 13, 8, 24, 5, 36)','(7, 13, 8, 5, 36)','(7, 8, 24, 5, 36)','Error: las tuplas son inmutables'], a:1, w:'a[:2] = (7, 13), luego (8,), luego a[3:] = (5, 36). Se reemplaza el 24 creando una tupla nueva.'},
{q:'¿Cuál es la complejidad de buscar un elemento en un arreglo heterogéneo?', o:['O(1)','O(log N)','O(N)','O(N²)'], a:2, w:'Igual que en el homogéneo: hasta N indexaciones.'}
]
},
{
id:'u03', num:'03', title:'Arreglos dinámicos', short:'Arreglos dinámicos',
lead:'Un arreglo dinámico reserva más memoria de la que usa. Así insertar al final cuesta [[O(1)]] amortizado, aunque una inserción individual pueda costar [[O(N)]].',
body: () => `
<h2>1. Tamaño vs capacidad</h2>
<ul><li><b>Tamaño</b>: cantidad de elementos guardados.</li><li><b>Capacidad</b>: memoria reservada.</li><li>Siempre <b>capacidad ≥ tamaño</b>. En un arreglo normal son iguales.</li><li>En Python, el arreglo dinámico es la <code>list</code>.</li></ul>

<h2>2. Inserción al final y factor de crecimiento</h2>
<p>La capacidad solo aumenta cuando, al insertar, <b>no hay espacio</b>. Entonces el arreglo crece X veces (X = <b>factor de crecimiento</b>) y copia todos sus elementos al nuevo espacio.</p>
<div class="lab" id="labDyn">
  <p class="lab-title">Simulador: arreglo dinámico (factor 2, capacidad inicial 2)</p>
  <p class="lab-sub">Inserta y borra al final. Las celdas naranjas son las copias del último redimensionamiento.</p>
  <div class="row"><button class="primary" id="dynAdd">Insertar al final</button><button id="dynDel">Borrar al final</button><button id="dynReset">Reiniciar</button></div>
  <div class="cells" id="dynCells"></div>
  <div class="stats"><span>Tamaño <b id="dynSize">0</b></span><span>Capacidad <b id="dynCap">2</b></span><span>Copias acumuladas <b id="dynCopies">0</b></span><span>Inserciones <b id="dynIns">0</b></span></div>
  <div class="log" id="dynLog">Listo. Inserta 9 elementos para reproducir el ejemplo del profesor.</div>
</div>
${tbl(['Paso','Inserta','Capacidad','Copias','Arreglo'],[
['1','10','2','0','10'],['2','20','2','0','10 20'],['3','30','4','2','10 20 30'],['4','40','4','0','10 … 40'],['5','50','8','4','10 … 50'],['6–8','60, 70, 80','8','0','10 … 80'],['9','90','16','8','10 … 90']])}
<p>Total: 9 inserciones + 14 copias = 23 operaciones. Las copias ocurren cuando el tamaño supera una potencia de 2.</p>

<h2>3. Demostración del O(1) amortizado</h2>
<p>Para insertar N elementos uno a uno, en el peor caso:</p>
${code(`f(N) = N            (inserciones)
     + (N-1) + (N-1)/2 + (N-1)/4 + (N-1)/8 + ...   (copias)`)}
<p>Las copias forman una <b>serie geométrica</b> de razón r = 1/2. Como 1 + 1/2 + 1/4 + … converge a 2:</p>
${code(`f(N) ≤ N + 2N - 2  →  O(N)`)}
<p>N inserciones cuestan [[O(N)]] en total, así que <b>cada inserción al final cuesta [[O(1)]] en promedio</b>. Esto se llama <b>análisis amortizado</b>: se mira el proceso completo, no un caso individual.</p>
<p>Comparación: el arreglo normal usaría N de memoria; el dinámico usa hasta 2N de capacidad y cerca de 3N operaciones. Ambos son lineales.</p>

<h2>4. Borrado al final y reducción</h2>
<p>Si tras borrar al final el tamaño queda <b>estrictamente menor</b> que capacidad / factor, la capacidad se reduce en ese factor. Siempre [[O(1)]].</p>
${tbl(['Paso','Acción','Tamaño','Capacidad'],[
['0','Inicial','5','8'],['1','Borrar 50 (4 no es menor que 8/2)','4','8'],['2','Borrar 40 → 3 &lt; 8/2','3','4'],['3','Borrar 30','2','4'],['4','Borrar 20 → 1 &lt; 4/2','1','2']])}

<h2>5. Resto de operaciones</h2>
<ul><li><b>Indexación</b> [[O(1)]] y <b>búsqueda</b> [[O(N)]]: los elementos siguen contiguos.</li>
<li><b>Modificación</b> [[O(1)]] en homogéneos. En <code>list</code> de Python también, <b>mientras no cambie el tipo</b>; si cambia, [[O(N)]].</li>
<li><b>Insertar o borrar en medio</b>: [[O(N)]], hay que correr elementos.</li></ul>
${tbl(['Estructura','Indexación','Inserción','Modificación','Borrado','Búsqueda'],[
['Arreglo dinámico','[[O(1)]]','[[O(1)]] al final (amortizado); [[O(N)]] otro caso','[[O(1)]] sin cambio de tipo; [[O(N)]] otro caso','[[O(1)]] en un extremo; [[O(N)]] otro caso','[[O(N)]]']])}

<h2>6. Ejemplo: Josephus Flavius</h2>
<p><b>Problema.</b> N jugadores en círculo, numerados 1..N. Se cuentan k y se elimina a ese jugador; se repite hasta que quede uno. ¿Cuál es el puesto seguro? (Versión original: 41 personas, k = 3.)</p>
<h3>Solución 1: contar de a uno</h3>
${code(`A = [1, 2, 3, ..., N]      # arreglo dinámico
posicion = 0
while size(A) > 1:
    contador = 0
    while contador < k:          # O(k)
        posicion += 1
        if posicion = cantidadJugadores - 1: posicion = 0
        contador += 1
    A.remove(posicion)           # O(N)
print(A[0])`)}
<p>N − 1 vueltas × (k + N) → [[O(N(N+k))]]. Si k es mayor que los vivos, da vueltas innecesarias.</p>
<h3>Solución 2: calcular el salto</h3>
${code(`while size(A) > 1:
    posicion = posicion + calcularSalto()   # usa k mod (jugadores vivos)
    A.remove(posicion)`)}
<p>N − 1 vueltas × (salto [[O(1)]] + borrado [[O(N)]]) → [[O(N²)]]. <b>Ya no depende de k.</b></p>
<div class="note"><p>Con lista enlazada o cola se obtiene la misma [[O(N²)]]. Con árboles de segmentos, Fenwick o estadísticos de orden: [[O(N log N)]]. Con programación dinámica: [[O(N)]]. Con divide y vencerás: [[O(k log N)]].</p></div>

${LAB_JOS()}

<h2>7. Práctica en Python</h2>
${tbl(['Operación','list de Python','Costo'],[
['Definir','<code>a = []</code> · <code>b = [0] * 4</code>','[[O(1)]] · [[O(N)]]'],
['Insertar al final','<code>a.append(x)</code>','[[O(1)]] amortizado'],
['Insertar en la posición i','<code>a.insert(i, x)</code>','[[O(N)]]'],
['Tamaño','<code>len(a)</code>','[[O(1)]]'],
['Modificar','<code>a[4] = 10</code>','[[O(1)]]'],
['Indexar','<code>a[4]</code>','[[O(1)]]'],
['Buscar','<code>a.index(8)</code> (ValueError si no está) · <code>8 in a</code>','[[O(N)]]'],
['Borrar por índice','<code>a.pop(6)</code> · <code>del a[6]</code>','[[O(N)]]'],
['Borrar el último','<code>a.pop()</code>','[[O(1)]]'],
['Borrar por valor','<code>a.remove(8)</code> (el primero que encuentre)','[[O(N)]]']])}
<p>Traza: <code>a = [i * 10 % 13 for i in range(1, 10)]</code> da [10, 7, 4, 1, 11, 8, 5, 2, 12]. Tras <code>a[4] = 10</code>: [10, 7, 4, 1, 10, 8, 5, 2, 12]. <code>a[4]</code> = 10 y <code>a.index(8)</code> = 5.</p>
`,
quiz:[
{q:'Arreglo dinámico con capacidad inicial 2 y factor 2. Tras insertar 9 elementos al final, ¿cuál es la capacidad?', o:['9','10','16','18'], a:2, w:'2 → 4 (al insertar el 3.º) → 8 (al 5.º) → 16 (al 9.º).'},
{q:'En ese mismo ejemplo, ¿cuántas copias se hicieron en total?', o:['8','14','16','23'], a:1, w:'2 + 4 + 8 = 14 copias. 23 es el total de operaciones (9 inserciones + 14 copias).'},
{q:'¿Cuál es la complejidad de insertar al final de un arreglo dinámico?', o:['O(1) siempre','O(1) amortizado','O(log N)','O(N) siempre'], a:1, w:'N inserciones cuestan O(N) en total; una individual puede costar O(N) si toca redimensionar.'},
{q:'¿Qué es el análisis amortizado?', o:['Analizar solo el mejor caso','Analizar el costo promedio de una secuencia completa de operaciones','Ignorar las constantes de f(N)','Analizar la memoria en vez del tiempo'], a:1, w:'Se reparte el costo total de la secuencia entre todas las operaciones.'},
{q:'Tamaño 5, capacidad 8, factor 2. Se borran 2 elementos al final. ¿Cuál es la capacidad?', o:['8','4','2','5'], a:1, w:'Tras el primer borrado: 4, que no es menor que 8/2. Tras el segundo: 3 < 4, la capacidad baja a 4.'},
{q:'Josephus, solución 2 (calcular el salto con módulo) sobre un arreglo dinámico. ¿Complejidad?', o:['O(N)','O(N·k)','O(N²)','O(N(N+k))'], a:2, w:'N − 1 iteraciones, cada una con un borrado O(N). Ya no depende de k.'},
{q:'Josephus, solución 1 (contar de a uno). ¿Complejidad?', o:['O(N + k)','O(N(N+k))','O(N log N)','O(k²)'], a:1, w:'N − 1 vueltas, cada una con un conteo O(k) y un borrado O(N).'},
{q:'En Python, ¿cómo se borra el elemento de ÍNDICE 6 de la lista a?', o:['a.remove(6)','a.pop(6)','a.erase(6)','a.delete(6)'], a:1, w:'pop(6) (o del a[6]) borra por índice. a.remove(6) borra el primer elemento cuyo VALOR es 6. erase y delete no existen en las listas de Python.'},
{q:'En una list de Python, modificar un elemento cambiando su tipo (de int a str), según el curso, cuesta:', o:['O(1)','O(log N)','O(N)','No está permitido'], a:2, w:'La modificación es O(1) solo mientras no cambie el tipo de dato.'}
]
},
{
id:'u04', num:'04', title:'Búsqueda y ordenamiento', short:'Búsqueda y ordenamiento',
lead:'Buscar en un arreglo ordenado cuesta [[O(log₂N)]] con búsqueda binaria. Ordenar comparando cuesta como mínimo [[O(N log N)]]; los tres algoritmos simples del curso son [[O(N²)]].',
body: () => `
<h2>1. Búsqueda binaria</h2>
<div class="note"><p><b>Requisito:</b> el arreglo debe estar ordenado ascendentemente.</p></div>
${code(`busquedaBinaria(X, e):
    inicio = 0
    fin = N - 1
    while inicio <= fin:
        medio = (inicio + fin) / 2       # división entera
        if X[medio] = e: return medio
        else if e < X[medio]: fin = medio - 1
        else: inicio = medio + 1
    return -1`)}
<p>Cada vuelta descarta la mitad. Conteo: f(N) = 2 + 4·log₂N + 1 → [[O(log₂N)]]. Con N = 1.000.000 son unas 20 vueltas.</p>
${tbl(['Vuelta','inicio','fin','medio','X[medio]','Acción'],[
['1','0','8','4','21','33 &gt; 21 → inicio = 5'],['2','5','8','6','33','Encontrado: retorna 6']])}
<p>Traza sobre X = [3, 8, 12, 15, 21, 27, 33, 40, 48] buscando 33. Si no está, termina cuando inicio &gt; fin y retorna −1.</p>

${LAB_BIN()}

<h2>2. Los tres algoritmos O(N²)</h2>
<h3>SelectSort</h3>
<p>En cada pasada i busca el <b>menor</b> de X[i..N−1] y lo intercambia con X[i].</p>
${code(`selectSort(X):
    for i = 0 to N-2:
        indiceMenor = i
        for j = i+1 to N-1:
            if X[j] < X[indiceMenor]: indiceMenor = j
        X[i], X[indiceMenor] = X[indiceMenor], X[i]`)}
<p>f(N) = 4·N(N−1)/2 → [[O(N²)]] siempre, esté o no ordenado. A lo sumo N − 1 intercambios.</p>
<h3>InsertSort</h3>
<p>Toma X[i] y lo baja a la izquierda mientras el anterior sea mayor. La parte 0..i queda ordenada.</p>
${code(`insertSort(X):
    for i = 1 to N-1:
        j = i
        while j > 0 and X[j-1] > X[j]:
            X[j-1], X[j] = X[j], X[j-1]
            j -= 1`)}
<p>f(N) = 3·N(N−1)/2 → [[O(N²)]] en el peor caso. Si ya está ordenado el <code>while</code> no entra: [[O(N)]] en el mejor caso.</p>
<h3>BubbleSort</h3>
<p>Compara vecinos y los intercambia si están en desorden. En cada pasada el <b>mayor</b> sube al final.</p>
${code(`bubbleSort(X):
    for i = 2 to N:
        for j = 0 to N-i:
            if X[j] > X[j+1]:
                X[j], X[j+1] = X[j+1], X[j]`)}
<p>f(N) = 2·N(N−1)/2 → [[O(N²)]].</p>

<div class="lab" id="labSort">
  <p class="lab-title">Simulador: ordenamiento pasada por pasada</p>
  <p class="lab-sub">Verde = posiciones que ya están en su lugar final. Naranja = lo que movió esta pasada.</p>
  <div class="row">
    <select id="sortAlg" aria-label="Algoritmo"><option value="select">SelectSort</option><option value="insert">InsertSort</option><option value="bubble">BubbleSort</option></select>
    <button class="primary" id="sortStep">Siguiente pasada</button><button id="sortReset">Reiniciar</button><button id="sortRand">Arreglo aleatorio</button>
  </div>
  <div class="cells" id="sortCells"></div>
  <div class="log" id="sortLog"></div>
</div>

<h3>Cómo reconocerlos en un parcial</h3>
${tbl(['Pasada','SelectSort','InsertSort','BubbleSort'],[
['Inicial','[5, 2, 4, 1, 3]','[5, 2, 4, 1, 3]','[5, 2, 4, 1, 3]'],
['1','[1, 2, 4, 5, 3]','[2, 5, 4, 1, 3]','[2, 4, 1, 3, 5]'],
['2','[1, 2, 4, 5, 3]','[2, 4, 5, 1, 3]','[2, 1, 3, 4, 5]'],
['3','[1, 2, 3, 5, 4]','[1, 2, 4, 5, 3]','[1, 2, 3, 4, 5]'],
['4','[1, 2, 3, 4, 5]','[1, 2, 3, 4, 5]','[1, 2, 3, 4, 5]']])}
<ul><li><b>SelectSort</b>: tras k pasadas, las primeras k posiciones tienen los k <b>menores</b> en su lugar final.</li>
<li><b>InsertSort</b>: tras k pasadas, las primeras k + 1 posiciones están ordenadas <b>entre sí</b>, pero pueden no ser los menores.</li>
<li><b>BubbleSort</b>: tras k pasadas, las últimas k posiciones tienen los k <b>mayores</b> en su lugar final.</li></ul>

<h2>3. Cota inferior del ordenamiento</h2>
<p><b>Teorema del límite inferior de comparación:</b> todo algoritmo que ordena solo comparando necesita, en el peor caso, del orden de <b>N·log N</b> comparaciones.</p>
<p>Algoritmos con [[O(N log N)]] (en el peor caso o en promedio): MergeSort, QuickSort, HeapSort, TimSort, IntroSort, SmoothSort. QuickSort es [[O(N log N)]] en promedio pero [[O(N²)]] en el peor caso.</p>

<h2>4. ¿Ordenar y buscar binario, o buscar lineal?</h2>
<p><b>Depende de cuántas búsquedas haya.</b> Leer N datos y hacer M búsquedas:</p>
<ul><li>Sin ordenar: N + M·N.</li><li>Ordenar + binaria: N + N·log₂N + M·log₂N.</li></ul>
${tbl(['N','M','Lineal','Ordenar + binaria','Gana'],[
['100','1','200','≈ 771','Lineal'],['100','10','1.100','≈ 830','Ordenar'],['100','50','5.100','≈ 1.097','Ordenar']])}

${LAB_COST()}

<h2>5. Práctica en Python</h2>
<p>Lista ordenada: <code>a = [11, 13, 16, 16, 16, 24, 30, 30, 39, 45, 48, 67]</code>, índices 0 a 11. Con <code>from bisect import bisect_left, bisect_right</code>:</p>
${tbl(['Llamada','Resultado','Explicación'],[
['<code>bisect_left(a, 16)</code>','2','Primer índice con valor ≥ 16: la primera aparición'],
['<code>bisect_right(a, 16)</code>','5','Primer índice con valor &gt; 16: justo después del último 16'],
['<code>bisect_right(a, 16) - bisect_left(a, 16)</code>','3','Cuántas veces aparece el 16'],
['<code>bisect_left(a, 25)</code>','6','El 25 no está: retorna dónde iría (punto de inserción), no −1'],
['<code>bisect_left(a, 48)</code>','10','El 48 está en el índice 10'],
['¿Está x?','<code>i = bisect_left(a, x)</code>','Está si <code>i &lt; len(a) and a[i] == x</code>']])}
<ul><li><code>a.sort()</code> ordena la lista en su lugar; <code>sorted(a)</code> crea una lista nueva. Ambos usan <b>Timsort</b> (mezcla MergeSort con InsertSort), [[O(N log N)]] en el peor caso y estable: los iguales conservan su orden.</li>
<li><code>a.index(x)</code> es búsqueda lineal [[O(N)]] aunque la lista esté ordenada. Para aprovechar el orden usa <code>bisect</code>: [[O(log N)]].</li></ul>
`,
quiz:[
{q:'¿Cuál es el requisito para aplicar búsqueda binaria en un arreglo?', o:['Que no tenga repetidos','Que esté ordenado','Que sea de tamaño par','Que sea dinámico'], a:1, w:'Sin orden no se puede descartar la mitad en cada vuelta.'},
{q:'En el peor caso, ¿cuántas vueltas hace la búsqueda binaria sobre 1.024 elementos, aproximadamente?', o:['10 a 11','32','512','1.024'], a:0, w:'log₂(1024) = 10; en el peor caso hay una vuelta más para cerrar el rango.'},
{q:'[5, 2, 4, 1, 3] tras UNA pasada de BubbleSort queda:', o:['[1, 2, 4, 5, 3]','[2, 5, 4, 1, 3]','[2, 4, 1, 3, 5]','[2, 1, 3, 4, 5]'], a:2, w:'El 5 sube al final intercambiándose con 2, 4, 1 y 3.'},
{q:'Tras 2 pasadas, las dos primeras posiciones contienen los dos menores del arreglo en su lugar final. ¿Qué algoritmo garantiza esto?', o:['BubbleSort','InsertSort','SelectSort','Búsqueda binaria'], a:2, w:'SelectSort fija el menor del resto en cada pasada. BubbleSort fija los mayores al final.'},
{q:'¿Cuál es el mejor caso de InsertSort?', o:['O(1)','O(log N)','O(N), si el arreglo ya está ordenado','O(N²)'], a:2, w:'Si ya está ordenado, el while nunca entra: solo N − 1 comparaciones.'},
{q:'bisect_left(a, 25) con a = [11, 13, 16, 16, 16, 24, 30, 30, 39, 45, 48, 67]. ¿Qué retorna?', o:['−1','5','6','7'], a:2, w:'El 25 no está. bisect_left retorna dónde iría para mantener el orden: después del 24 (índice 5), es decir 6. No retorna −1.'},
{q:'Según el teorema del límite inferior, ordenar comparando requiere en el peor caso al menos:', o:['N comparaciones','N·log N comparaciones','N² comparaciones','log N comparaciones'], a:1, w:'Por eso MergeSort y HeapSort son óptimos entre los algoritmos por comparación.'},
{q:'N = 100 datos y M = 1 búsqueda. ¿Qué conviene?', o:['Ordenar y buscar binario','Buscar lineal sin ordenar','Da igual','Usar InsertSort y buscar lineal'], a:1, w:'Lineal: 100 + 100 = 200. Ordenar + binaria: ≈ 771.'},
{q:'bisect_right(a, 16) sobre la misma lista. ¿Resultado?', o:['2','4','5','−3'], a:2, w:'Primer índice con valor mayor que 16: el 24, en el índice 5. bisect_left(a, 16) daría 2.'},
{q:'¿Qué algoritmo usan sorted() y list.sort() de Python?', o:['QuickSort','Timsort (MergeSort + InsertSort)','HeapSort','BubbleSort'], a:1, w:'Timsort aprovecha los tramos que ya vienen ordenados. Es O(N log N) en el peor caso y estable.'}
]
},
{
id:'u05', num:'05', title:'Listas, colas y pilas', short:'Listas, colas, pilas',
lead:'Una lista enlazada es [[O(1)]] solo en los extremos; en cualquier otra posición cuesta [[O(N)]]. Por eso se usa para colas, pilas y deques, que solo operan en los extremos.',
body: () => `
<h2>1. Estructura de una lista enlazada</h2>
<ul><li>Los elementos <b>no</b> están contiguos en memoria, ni siquiera en orden.</li>
<li>Cada elemento va dentro de un <b>nodo</b>: el elemento + uno o dos enlaces.</li>
<li><b>Simplemente enlazada</b>: el nodo tiene <code>next</code>. La lista guarda <code>first</code> y <code>size</code>.</li>
<li><b>Doblemente enlazada</b>: el nodo tiene <code>next</code> y <code>prev</code>. La lista guarda <code>first</code>, <code>last</code> y <code>size</code>.</li>
<li>El último nodo tiene <code>next = null</code>; el primero, <code>prev = null</code>.</li></ul>
${code(`Lista L: first = 0x05, last = 0x07, size = 3

  [0x05] 10  <-->  [0x10] 20  <-->  [0x07] 30
  prev=null        prev=0x05        prev=0x10
  next=0x10        next=0x07        next=null`)}

<h2>2. Indexación, modificación y búsqueda</h2>
<p>La lista solo sabe dónde están el primero y el último: acceder a ellos es [[O(1)]]. Para otro índice hay que caminar desde el extremo más cercano.</p>
${code(`indexacion(X, i):
    if i < 0 OR i >= X.size: return ERROR
    if i < X.size/2:
        p = X.first
        repetir i veces: p = p.next
    else:
        p = X.last
        repetir X.size-1-i veces: p = p.prev
    return p`)}
<p>Peor caso N/2 saltos → [[O(N)]]. <b>Modificación</b>: llegar [[O(N)]] + cambiar [[O(1)]]; en los extremos [[O(1)]].</p>
${code(`busquedaLineal(X, e):
    p = X.first
    while p ≠ null:
        if p.elm = e: return True
        p = p.next
    return False`)}
<p>Búsqueda: [[O(N)]].</p>
<div class="note"><p><b>¿Binaria en una lista ordenada?</b> Se puede, pero no mejora. Con indexación simple (desde un extremo cada vez): [[O(N log N)]]. Con indexación inteligente (moviéndose desde el último índice consultado): [[O(N)]].</p></div>

<h2>3. Inserción</h2>
${code(`InsertarAlFinal(X, e):                 InsertarAlInicio(X, e):
    p = new nodo; p.elm = e                p = new nodo; p.elm = e
    if X.size = 0: X.first = p             if X.size = 0: X.last = p
    else:                                  else:
        (X.last).next = p                      (X.first).prev = p
        p.prev = X.last                        p.next = X.first
    X.last = p                             X.first = p
    X.size += 1                            X.size += 1`)}
<p>Ambas: f(N) = 7 → [[O(1)]].</p>
<p><b>En un índice i</b>: llegar al nodo q que ocupa la posición i [[O(N)]] + reenlazar [[O(1)]] → [[O(N)]].</p>
${code(`p.prev = q.prev
(q.prev).next = p
q.prev = p
p.next = q
X.size += 1`)}
<div class="note"><p>El orden importa: si se pisa <code>q.prev</code> antes de usarlo, se pierde la referencia al nodo anterior.</p></div>

<h2>4. Borrado</h2>
${tbl(['Caso','Pasos','Costo'],[
['Último','<code>next</code> del penúltimo = null, last = penúltimo, size − 1','[[O(1)]]'],
['Primero','<code>prev</code> del segundo = null, first = segundo, size − 1','[[O(1)]]'],
['En medio (por índice)','Llegar al nodo, enlazar su anterior con su siguiente, size − 1','[[O(N)]]'],
['Por elemento','Buscarlo [[O(N)]] + reenlazar [[O(1)]]','[[O(N)]]']])}
<div class="note"><p>Borrar el último en [[O(1)]] requiere doble enlace. En una simple hay que recorrer para hallar el penúltimo.</p></div>
${tbl(['Estructura','Indexación','Inserción','Modificación','Borrado','Búsqueda'],[
['Lista enlazada','[[O(1)]] extremos; [[O(N)]] resto','[[O(1)]] extremos; [[O(N)]] resto','[[O(1)]] extremos; [[O(N)]] resto','[[O(1)]] extremos; [[O(N)]] resto','[[O(N)]]']])}

${LAB_LL()}

<h2>5. Colas, pilas y deques</h2>
${tbl(['Estructura','Política','push','pop','peek'],[
['Cola','<b>FIFO</b>: primero en entrar, primero en salir','Al final','Del inicio','El primero'],
['Pila','<b>LIFO</b>: último en entrar, primero en salir','Al tope','Del tope','El tope'],
['Deque','Doble extremo','Ambos extremos','Ambos extremos','Ambos extremos']])}
<p>Todas: push, pop y peek en [[O(1)]]. Buscar sería [[O(N)]] (poco común).</p>

<div class="lab" id="labQS">
  <p class="lab-title">Simulador: cola y pila con las mismas operaciones</p>
  <p class="lab-sub">Haz push de un valor y luego pop o peek. Observa qué sale de cada una.</p>
  <div class="row"><input type="number" id="qsVal" value="10" aria-label="Valor"><button class="primary" id="qsPush">push</button><button id="qsPop">pop</button><button id="qsPeek">peek</button><button id="qsReset">Reiniciar</button><button id="qsDemo">Cargar ejemplo del profesor</button></div>
  <div class="twocol">
    <div><div class="lane-label">Cola (frente → final)</div><div class="cells" id="qCells"></div></div>
    <div><div class="lane-label">Pila (fondo → tope)</div><div class="cells" id="sCells"></div></div>
  </div>
  <div class="log" id="qsLog"></div>
</div>

<h3>Pruebas de escritorio del profesor</h3>
<p>Secuencia: push 10, 25, 18 · pop · push 34 · peek · push 27 · pop · peek · pop.</p>
${tbl(['Instrucción','Cola','Imprime','Pila','Imprime'],[
['push 10, 25, 18','[10, 25, 18]','','[10, 25, 18]',''],
['pop','[25, 18]','10','[10, 25]','18'],
['push 34','[25, 18, 34]','','[10, 25, 34]',''],
['peek','','25','','34'],
['push 27','[25, 18, 34, 27]','','[10, 25, 34, 27]',''],
['pop','[18, 34, 27]','25','[10, 25, 34]','27'],
['peek','','18','','34'],
['pop','[34, 27]','18','[10, 25]','34']])}
<p>Salida de la cola: <b>10 25 25 18 18</b>. Salida de la pila: <b>18 34 27 34 34</b>.</p>
<p><b>Ejemplo 3 (cola c + pila p):</b> c.push(50), c.push(70), p.push(60), p.push(40), print(c.peek()), print(p.pop()), p.push(c.pop()), c.push(p.peek() − 10), print(p.peek()), print(c.pop()). Salida: <b>50 40 50 70</b>.</p>

<h2>6. Práctica en Python con deque</h2>
${tbl(['Operación','Cola','Pila'],[
['Crear','<code>cola = deque()</code>','<code>pila = deque()</code>'],
['push','<code>cola.append(x)</code>','<code>pila.append(x)</code>'],
['pop','<code>cola.popleft()</code>','<code>pila.pop()</code>'],
['peek','<code>cola[0]</code>','<code>pila[-1]</code>']])}
${code(`a = deque(['P','Y','T','H','O','N'])
while len(a) > 0:
    x = a.popleft()
    if ord(x) % 2 == 1: print(x, end='')
# P=80 Y=89 T=84 H=72 O=79 N=78  →  imprime YO

b = deque()
for i in range(1, 10): b.append(i)
while len(b) > 0:
    x = b.pop()                      # saca 9, 8, ..., 1
    y = log(x, 2)
    if y == int(y): print(x, end='') # ¿potencia de 2?
# imprime 8421`)}
`,
quiz:[
{q:'En una lista doblemente enlazada, ¿cuánto cuesta indexar un elemento en la mitad?', o:['O(1)','O(log N)','O(N)','O(N²)'], a:2, w:'Hay que caminar hasta N/2 nodos desde el extremo más cercano.'},
{q:'¿Cuánto cuesta insertar al inicio de una lista enlazada?', o:['O(1)','O(log N)','O(N)','Depende del tamaño'], a:0, w:'Solo se cambian enlaces y la referencia first: f(N) = 7.'},
{q:'Una estructura donde sale primero el que lleva más tiempo dentro es:', o:['Pila (LIFO)','Cola (FIFO)','Montículo','Arreglo dinámico'], a:1, w:'FIFO: First In, First Out.'},
{q:'Cola: push 10, push 25, push 18, pop, push 34, peek. ¿Qué imprime el peek?', o:['10','18','25','34'], a:2, w:'El pop saca el 10; el frente queda en 25.'},
{q:'Pila: push 10, push 25, push 18, pop, push 34, push 27, pop, peek. ¿Qué imprime el peek?', o:['27','34','25','18'], a:1, w:'Se saca 18, entran 34 y 27, se saca 27; el tope es 34.'},
{q:'Búsqueda binaria sobre una lista ordenada usando indexación simple (desde un extremo cada vez). ¿Complejidad?', o:['O(log N)','O(N)','O(N log N)','O(1)'], a:2, w:'log N indexaciones, cada una O(N).'},
{q:'En Python, con pila = deque(), ¿cómo se hace el pop de la pila?', o:['pila.popleft()','pila.pop()','pila.remove()','pila[-1]'], a:1, w:'popleft es el pop de la cola; pila[-1] es el peek.'},
{q:'Borrar la primera aparición de un valor en una lista enlazada cuesta:', o:['O(1)','O(log N)','O(N)','O(N²)'], a:2, w:'Buscar es O(N); reenlazar es O(1).'},
{q:'Cola c y pila p: c.push(50), c.push(70), p.push(60), p.push(40), print(c.peek()), print(p.pop()). ¿Salida?', o:['50 40','70 60','50 60','70 40'], a:0, w:'El frente de la cola es 50; el tope de la pila es 40.'}
]
},
{
id:'u06', num:'06', title:'Montículos binarios', short:'Montículos binarios',
lead:'Un montículo da el menor en [[O(1)]], inserta y saca la cima en [[O(log₂N)]]; buscar o borrar otro elemento cuesta [[O(N)]].',
body: () => `
<h2>1. Qué problema resuelve</h2>
<p>Se necesita: insertar, conocer el menor en [[O(1)]] y eliminar ese menor, con inserción y borrado mejores que [[O(N)]]. Ni un arreglo ordenado ni una lista lo logran a la vez.</p>

<h2>2. Definición y reglas</h2>
<p>Un montículo (heap) organiza los elementos como una pirámide. Es <b>binario</b>: cada nodo tiene a lo sumo 2 hijos y todo nodo, menos la cima, tiene un único padre.</p>
<ul><li><b>Regla 1, orden.</b> En un montículo <b>ascendente</b> (min-heap) cada hijo es ≥ su padre: el <b>menor está en la cima</b>. En el descendente (max-heap) es al revés.</li>
<li><b>Regla 2, forma.</b> Todos los niveles completos excepto el último, y en el último los nodos <b>lo más a la izquierda posible</b>.</li>
<li>No hay orden entre hermanos ni entre elementos del mismo nivel.</li>
<li>Altura: ⌊log₂N⌋ + 1 niveles. Por eso subir o bajar un elemento cuesta [[O(log₂N)]].</li></ul>

<h2>3. Implementación con nodos</h2>
<p>Cada nodo guarda <code>elm</code>, <code>father</code>, <code>left</code>, <code>right</code>; el montículo guarda <code>top</code> y <code>size</code>.</p>
<p><b>Paso 1, agregación:</b> el lugar del nuevo se halla con los bits de <code>size</code>. Se quita el primer 1 y se lee el resto: <b>0 = izquierda, 1 = derecha</b>. Ejemplo: nodo 6 = 110₂ → «10» → derecha, luego izquierda.</p>
${code(`a = X.size
while a > 1:
    r.push(a % 2)        # r es una pila
    a = a // 2
q = X.top
for i = 1 to r.size - 1:
    if r.pop() = 0: q = q.left
    else: q = q.right
if r.pop() = 0: q.left = p
else: q.right = p`)}
<p><b>Paso 2, reordenamiento:</b> subir el nuevo mientras su padre sea mayor.</p>
${code(`while p ≠ X.top and p.father.elm > p.elm:
    switch(p.father.elm, p.elm)
    p = p.father`)}
<p>Ambos pasos: [[O(log₂N)]].</p>

<h2>4. Implementación con arreglo dinámico</h2>
<p>Es la que usa <code>heapq</code> de Python. Los niveles van uno tras otro: índice 0 = cima, 1–2 = nivel 1, 3–6 = nivel 2, 7–14 = nivel 3.</p>
${tbl(['Relación','Índice (base 0)'],[['Hijo izquierdo de k','<b>2k + 1</b>'],['Hijo derecho de k','<b>2k + 2</b>'],['Padre de k','<b>(k − 1) // 2</b>']])}
${code(`insertar(X, e):
    X.append(e)                            # paso 1: O(1) amortizado
    k = X.size - 1
    while k > 0 and X[k] < X[(k-1)//2]:    # paso 2: O(log N)
        swap(X[k], X[(k-1)//2])
        k = (k-1)//2`)}
<p>Ventajas: no necesita pila auxiliar, indexa en [[O(1)]] y el menor está siempre en X[0]. La búsqueda sigue siendo [[O(N)]]: el orden del montículo no dice en qué rama está un valor.</p>

<div class="lab" id="labHeap">
  <p class="lab-title">Simulador: montículo binario</p>
  <p class="lab-sub">Inserta valores o saca la cima. Verás el árbol, el arreglo con índices y cada intercambio.</p>
  <div class="row">
    <select id="heapType" aria-label="Tipo de montículo"><option value="min">Ascendente (min)</option><option value="max">Descendente (max)</option></select>
    <input type="number" id="heapVal" value="4" aria-label="Valor a insertar"><button class="primary" id="heapIns">Insertar</button><button id="heapPop">Sacar cima</button><button id="heapReset">Vaciar</button><button id="heapDemo">Ejemplo del profesor</button>
  </div>
  <div style="overflow-x:auto"><svg id="heapSvg" viewBox="0 0 640 230" width="100%" role="img" aria-label="Árbol del montículo"></svg></div>
  <div class="cells" id="heapCells"></div>
  <div class="log" id="heapLog"></div>
</div>

<h3>Traza de inserción (ascendente)</h3>
${tbl(['Inserta','Tras append','Sube','Resultado'],[
['5','[5]','—','[5]'],['3','[5, 3]','3↔5','[3, 5]'],['8','[3, 5, 8]','—','[3, 5, 8]'],
['1','[3, 5, 8, 1]','1↔5, 1↔3','[1, 3, 8, 5]'],['9','[1, 3, 8, 5, 9]','—','[1, 3, 8, 5, 9]'],['2','[1, 3, 8, 5, 9, 2]','2↔8','[1, 3, 2, 5, 9, 8]']])}

<h2>5. Borrado</h2>
<h3>Caso 1: sacar la cima [[O(log₂N)]]</h3>
<ol><li>Reemplazar la cima por el <b>último</b> elemento (el más abajo y más a la derecha). [[O(1)]].</li>
<li><b>Bajarlo</b> intercambiándolo con el <b>hijo menor</b> mientras sea mayor que él. En empate, el <b>hijo izquierdo</b>. [[O(log₂N)]].</li></ol>
${tbl(['Paso','Arreglo','Explicación'],[
['0','[2, 3, 7, 6, 4, 9, 8]','Inicial'],['1','[8, 3, 7, 6, 4, 9]','El 8 reemplaza al 2'],['2a','[3, 8, 7, 6, 4, 9]','Hijos del 8: 3 y 7 → baja por el 3'],['2b','[3, 4, 7, 6, 8, 9]','Hijos del 8: 6 y 4 → baja por el 4']])}
<h3>Caso 2: borrar otro elemento [[O(N)]]</h3>
<ol start="0"><li><b>Buscarlo</b> [[O(N)]]. Si no está, nada. Si es el último, se borra y listo.</li>
<li>Reemplazarlo por el último [[O(1)]].</li>
<li><b>Subirlo o bajarlo</b> según corresponda [[O(log₂N)]].</li></ol>
${tbl(['Paso','Arreglo','Explicación'],[
['0','[2, 3, 7, 5, 4, 9, 8, 6]','Se busca el 3: índice 1'],['1','[2, 6, 7, 5, 4, 9, 8]','El 6 reemplaza al 3'],['2','[2, 4, 7, 5, 6, 9, 8]','Hijos del 6: 5 y 4 → baja por el 4']])}

<h2>6. Colas con prioridad y HeapSort</h2>
<p>En una <b>cola con prioridad</b> sale el de mayor prioridad, no el primero en llegar. Con lista enlazada habría que elegir: push [[O(1)]] y pop [[O(N)]], o pop [[O(1)]] y push [[O(N)]]. Con montículo ambos son [[O(log₂N)]].</p>
${code(`# HeapSort: A = arreglo, B = montículo vacío
for i = 0 to N-1: B.add(A[i])       # N · O(log N)
for i = 0 to N-1: A[i] = B.pop()    # N · O(log N)`)}
<p>f(N) = 2·N·log₂N → [[O(N log N)]].</p>

${LAB_HS()}

<h2>7. Ejemplo completo (montículo descendente)</h2>
<p>Insertar 10, 23, 8, 37, 5, 41, 2 y sacar la cima dos veces. En el descendente, al bajar se elige el hijo <b>mayor</b>.</p>
${tbl(['Acción','Arreglo'],[
['+10, +23, +8','[23, 10, 8]'],['+37 (sube sobre 10 y 23)','[37, 23, 8, 10]'],['+5','[37, 23, 8, 10, 5]'],['+41 (sube sobre 8 y 37)','[41, 23, 37, 10, 5, 8]'],['+2','[41, 23, 37, 10, 5, 8, 2]'],
['pop: el 2 sube a la cima y baja por 37 y 8','[37, 23, 8, 10, 5, 2]'],['pop: el 2 sube a la cima y baja por 23 y 10','[23, 10, 8, 2, 5]']])}

<h2>8. Tabla resumen</h2>
${tbl(['Estructura','Indexación','Inserción','Modificación','Borrado','Búsqueda','Heapify'],[
['Montículo binario','[[O(1)]], cima incluida','[[O(log₂N)]]','[[O(N)]]*','[[O(log₂N)]] cima; [[O(N)]] otro','[[O(N)]]','[[O(N)]]**']])}
<p>* Modificar = borrar (con búsqueda) + insertar. ** Heapify convierte un arreglo en montículo en [[O(N)]], no en [[O(N log N)]] (Cormen, <i>Introduction to Algorithms</i>, 3.ª ed., sección 6.3).</p>

<h2>9. Práctica en Python con heapq</h2>
${code(`import heapq
a = []
heapq.heappush(a, 12); heapq.heappush(a, 34); heapq.heappush(a, 7)
print(heapq.heappop(a))   # 7    (saca y retorna la cima)
print(a[0])               # 12   (ve la cima sin sacarla)
print(len(a))             # 2
b = [51, 26, 48]
heapq.heapify(b)          # O(N)
print(heapq.heappop(b))   # 26

monticulo = []
for letra in 'PYTHON': heapq.heappush(monticulo, letra)
while monticulo: print(heapq.heappop(monticulo), end='')   # HNOPTY`)}
<div class="note"><p><code>heapq</code> es ascendente. Para un descendente se insertan los valores negados (−x) y se niega al sacar.</p></div>
`,
quiz:[
{q:'En un montículo guardado en arreglo (base 0), ¿dónde están los hijos del índice k?', o:['2k y 2k + 1','2k + 1 y 2k + 2','k + 1 y k + 2','k/2 y k/2 + 1'], a:1, w:'Con base 0: 2k + 1 y 2k + 2. El padre está en (k − 1) // 2.'},
{q:'¿Cuál es el índice del padre del elemento en el índice 9?', o:['3','4','5','8'], a:1, w:'(9 − 1) // 2 = 4.'},
{q:'Se insertan 5, 3, 8, 1, 9, 2 en un montículo ascendente vacío. ¿Cómo queda el arreglo?', o:['[1, 2, 3, 5, 8, 9]','[1, 3, 2, 5, 9, 8]','[1, 3, 8, 5, 9, 2]','[1, 2, 8, 5, 9, 3]'], a:1, w:'El 1 sube dos veces y el 2 sube sobre el 8. Un montículo no es un arreglo ordenado.'},
{q:'Montículo ascendente [2, 3, 7, 6, 4, 9, 8]. Tras sacar la cima queda:', o:['[3, 4, 7, 6, 8, 9]','[3, 6, 7, 8, 4, 9]','[3, 4, 6, 7, 8, 9]','[8, 3, 7, 6, 4, 9]'], a:0, w:'El 8 pasa a la cima, baja por el 3 y luego por el 4.'},
{q:'¿Cuál es la complejidad de heapify (convertir un arreglo de N elementos en montículo)?', o:['O(log N)','O(N)','O(N log N)','O(N²)'], a:1, w:'Es O(N). Insertar uno a uno los N elementos sí sería O(N log N).'},
{q:'¿Cuánto cuesta buscar un valor cualquiera en un montículo?', o:['O(1)','O(log N)','O(N)','O(N log N)'], a:2, w:'El orden padre-hijo no dice en qué rama está el valor: búsqueda lineal.'},
{q:'¿Cuánto cuesta borrar un elemento que NO es la cima?', o:['O(1)','O(log N)','O(N)','O(N log N)'], a:2, w:'Buscar O(N) + reemplazar O(1) + subir o bajar O(log N) = O(N).'},
{q:'¿Cuál de estos arreglos es un montículo ascendente válido?', o:['[1, 5, 2, 3, 9, 8]','[2, 1, 3, 4, 5, 6]','[1, 3, 2, 5, 9, 8]','[1, 3, 2, 5, 9, 1]'], a:2, w:'En A el 5 tiene un hijo 3. En B la cima no es la menor. En D el 1 del final es hijo del 2.'},
{q:'¿Por qué las colas con prioridad usan montículos y no listas enlazadas?', o:['Porque la lista no permite insertar','Porque con lista o push o pop sería O(N); con montículo ambos son O(log N)','Porque el montículo busca en O(1)','Porque la lista usa más memoria'], a:1, w:'La lista obliga a sacrificar push o pop; el montículo equilibra ambos.'},
{q:'Montículo DEScendente: se insertan 10, 23, 8, 37, 5, 41, 2 y se saca la cima dos veces. ¿Cómo queda?', o:['[23, 10, 8, 2, 5]','[37, 23, 8, 10, 5]','[23, 10, 8, 5, 2]','[2, 5, 8, 10, 23]'], a:0, w:'Tras las inserciones: [41, 23, 37, 10, 5, 8, 2]. Los dos pops dejan [23, 10, 8, 2, 5].'},
{q:'Con heapq, se insertan las letras de "PYTHON" y se sacan todas. ¿Qué se imprime?', o:['PYTHON','NOHTYP','HNOPTY','YTPONH'], a:2, w:'heapq es ascendente: las letras salen en orden alfabético.'}
]
}
];

/* ============ Resumen ============ */
const SUMMARY = () => `
${arrTitle('Resumen del primer corte')}
<p class="lead">La tabla que hay que saber de memoria, las trampas más comunes y un simulacro con preguntas de las unidades 02 a 06.</p>
<div class="exam-intro"><a class="btn primary" href="#quiz">Ir al simulacro del primer corte</a><span class="lab-sub" style="margin:0">${EXAM_SIZE} preguntas al azar entre ${cutUnits(1).reduce((n,u)=>n+u.quiz.length,0)}</span></div>
${KEY}
<h2>Estructuras</h2>
${tbl(['Estructura','Indexación','Modificación','Inserción','Borrado','Búsqueda'],[
['Arreglo homogéneo','[[O(1)]]','[[O(1)]]','[[O(N)]] si se pudiera','[[O(N)]] si se pudiera','[[O(N)]]'],
['Arreglo heterogéneo (tupla)','[[O(1)]]','[[O(N)]] slicing','[[O(N)]] slicing','[[O(N)]] slicing','[[O(N)]]'],
['Arreglo dinámico','[[O(1)]]','[[O(1)]] sin cambio de tipo','[[O(1)]] amort. al final; [[O(N)]] otro','[[O(1)]] en extremo; [[O(N)]] otro','[[O(N)]]'],
['Arreglo ordenado','[[O(1)]]','—','—','—','[[O(log₂N)]] binaria'],
['Lista enlazada','[[O(1)]] extremos; [[O(N)]] resto','[[O(1)]] extremos; [[O(N)]] resto','[[O(1)]] extremos; [[O(N)]] resto','[[O(1)]] extremos; [[O(N)]] resto','[[O(N)]]'],
['Cola / Pila','[[O(1)]] peek','poco común','[[O(1)]] push','[[O(1)]] pop','[[O(N)]] poco común'],
['Deque','[[O(1)]] extremos','poco común','[[O(1)]] extremos','[[O(1)]] extremos','[[O(N)]] poco común'],
['Montículo binario','[[O(1)]], cima [[O(1)]]','[[O(N)]]','[[O(log₂N)]]','[[O(log₂N)]] cima; [[O(N)]] otro','[[O(N)]]']])}
<p>Heapify: [[O(N)]].</p>
<h2>Algoritmos</h2>
${tbl(['Algoritmo','Mejor','Peor','Conteo del curso','Idea'],[
['Búsqueda lineal','[[O(1)]]','[[O(N)]]','1 + 2N + 1','Recorrer'],
['Búsqueda binaria','[[O(1)]]','[[O(log₂N)]]','2 + 4·log₂N + 1','Requiere orden'],
['SelectSort','[[O(N²)]]','[[O(N²)]]','4·N(N−1)/2','Pone el menor al inicio'],
['InsertSort','[[O(N)]]','[[O(N²)]]','3·N(N−1)/2','Baja cada elemento'],
['BubbleSort','[[O(N²)]]','[[O(N²)]]','2·N(N−1)/2','Sube el mayor al final'],
['HeapSort','[[O(N log N)]]','[[O(N log N)]]','2·N·log₂N','N push + N pop'],
['Josephus sol. 1 / sol. 2','—','[[O(N(N+k))]] / [[O(N²)]]','—','Contar vs calcular salto']])}
<h2>16 trampas de parcial</h2>
<ol>
<li><b>Indexar no es buscar.</b> Indexar va al índice i; buscar encuentra un valor.</li>
<li>Las <b>tuplas son inmutables</b>; las <code>list</code> sí se modifican.</li>
<li><b>O(1) amortizado no es O(1) siempre</b>: una inserción puede costar O(N).</li>
<li>La capacidad baja solo si el tamaño queda <b>estrictamente menor</b> que capacidad/factor.</li>
<li>La binaria <b>exige orden</b>, y en listas enlazadas no mejora.</li>
<li>Insertar en medio de una lista es O(N) por el recorrido, aunque reenlazar sea O(1).</li>
<li>Cola = FIFO (<code>append</code> + <code>popleft</code>); pila = LIFO (<code>append</code> + <code>pop</code>).</li>
<li>Un montículo <b>no es un arreglo ordenado</b>: hermanos y niveles no tienen orden.</li>
<li>En un min-heap el menor es O(1), pero el <b>mayor es O(N)</b> (está en alguna hoja).</li>
<li><b>Heapify es O(N)</b>; insertar uno a uno N elementos es O(N log N).</li>
<li>Al bajar en un min-heap se elige el hijo menor; <b>en empate, el izquierdo</b>.</li>
<li>Borrar un elemento que no es la cima es O(N), y el reemplazo puede <b>subir</b> en vez de bajar.</li>
<li>Índices del heap en base 0: hijos 2k+1 y 2k+2, padre (k−1)//2. En base 1: 2k, 2k+1 y k//2.</li>
<li><code>bisect_left</code> con un elemento ausente retorna su punto de inserción, no −1: verifica con <code>a[i] == x</code>.</li>
<li>InsertSort es O(N) si ya está ordenado; SelectSort es O(N²) siempre.</li>
<li>QuickSort es O(N²) en el peor caso, O(N log N) en promedio.</li>
</ol>
<h2>Notas de revisión del material</h2>
<p>Al comparar las diapositivas con ejecuciones reales aparecen estos detalles. En el parcial usa la versión correcta.</p>
${tbl(['Tema','En el material','Correcto'],[
['Búsqueda en lista','<code>while p ≠ X.last</code>','<code>while p ≠ null</code>: si no, nunca revisa el último nodo'],
['Indexación en lista','<code>for j = 0 to i</code>','Bastan i saltos (sigue siendo O(N))'],
['Inserción en heap-arreglo','<code>k = X.size</code> tras <code>append</code>','El índice del nuevo es <code>X.size − 1</code>'],
['HeapSort','<code>for i = 0 to N</code>','<code>for i = 0 to N−1</code>'],
['Reducción del arreglo dinámico','«inferior a x−1 veces su capacidad»','El ejemplo aplica «tamaño &lt; capacidad / x»']])}
`;

const HERO_CODE = `def insertar(H, x):
    H.append(x)
    k = len(H) - 1
    while k > 0 and H[(k - 1) // 2] > H[k]:
        H[k], H[(k - 1) // 2] = H[(k - 1) // 2], H[k]
        k = (k - 1) // 2`;
const HOME = () => `
<section class="hero">
<div class="hero-code"><div class="bar"><i></i><i></i><i></i><span>monticulo.py</span></div>${code(HERO_CODE)}</div>
<h1>Estructuras de Datos desde cero</h1>
<div class="hero-meta"><span>Dos cortes</span><b>/</b><span>${UNITS.length} unidades</span><b>/</b><span>${CODE.P.length} retos de código</span><b>/</b><span>Juez de Python</span></div>
<p class="sub2">Primer corte: arreglos, listas, pilas, colas y montículos. Segundo corte: árboles de búsqueda, AVL y hashing. Con simuladores, quices por unidad y ejercicios de parciales viejos. Escribe tu solución en Python y el juez te dice si es correcta y <strong>cuánto cuesta en Big O</strong>.</p>
<div class="hero-ctas"><a class="btn primary" href="#u02">Empezar el primer corte</a><a class="btn primary" href="#u07">Empezar el segundo corte</a><a class="btn" href="#codigo">Punto de código</a><a class="btn" href="#arboles">Árboles binarios</a></div>
<p class="hero-foot">Creado por <a href="https://github.com/Joglo61" target="_blank" rel="noopener">@Joglo61</a> para el curso de Estructuras de Datos, UNAL Medellín</p>
</section>
<p class="lead">Teoría de las unidades 02 a 09 en dos cortes, simuladores para ver cada estructura en acción y un quiz al final de cada unidad con la explicación de cada respuesta.</p>
${KEY}
<h2>Cómo usar esta guía</h2>
<ol><li>Lee una unidad completa y juega con su simulador.</li><li>Haz el quiz del final. Apruebas con 80 % o más.</li><li>Repite el quiz hasta aprobar; las preguntas cambian de orden.</li><li>Al final de cada corte, haz su simulacro (<a href="#resumen">primer corte</a>, <a href="#resumen2">segundo corte</a>): te dice qué unidad repasar.</li></ol>
<p>Todo el curso se reduce a una pregunta: <b>¿cuánto cuesta cada operación en cada estructura?</b> Las cinco operaciones son siempre las mismas: indexación, modificación, inserción, borrado y búsqueda.</p>
<h2>Primer corte · unidades 02 a 06</h2>
<div class="units">${cutUnits(1).map(u => `<a class="unit-row" href="#${u.id}"><span class="idx">U${u.num}</span><span><b>${u.title}</b><small>${u.quiz.length} preguntas</small></span>${scoreBadge(u.id)}</a>`).join('')}<a class="unit-row" href="#resumen"><span class="idx">Σ</span><span><b>Resumen y simulacro del primer corte</b><small>${EXAM_SIZE} preguntas al azar de las unidades 02 a 06</small></span>${scoreBadge('final')}</a></div>
<h2>Segundo corte · unidades 07 a 09</h2>
<div class="units">${cutUnits(2).map(u => `<a class="unit-row" href="#${u.id}"><span class="idx">U${u.num}</span><span><b>${u.title}</b><small>${u.quiz.length} preguntas</small></span>${scoreBadge(u.id)}</a>`).join('')}<a class="unit-row" href="#resumen2"><span class="idx">Σ</span><span><b>Resumen y simulacro del segundo corte</b><small>${EXAM_SIZE} preguntas al azar de las unidades 07 a 09</small></span>${scoreBadge('final2')}</a></div>
<h2>Práctica con parciales</h2>
<div class="units"><a class="unit-row" href="#p1"><span class="idx">N1</span><span><b>Primer corte, nivel 1: ¿qué imprime y cuál es su Big O?</b><small>Selección múltiple</small></span>${scoreBadge('p1')}</a><a class="unit-row" href="#p2"><span class="idx">N2</span><span><b>Primer corte, nivel 2: respuesta abierta</b><small>Salidas, Big O y montículos sin opciones</small></span>${scoreBadge('p2')}</a><a class="unit-row" href="#q1"><span class="idx">N1</span><span><b>Segundo corte, nivel 1: ¿qué imprime y cuál es su Big O?</b><small>Árboles, AVL y hashing, selección múltiple</small></span>${scoreBadge('q1')}</a><a class="unit-row" href="#q2"><span class="idx">N2</span><span><b>Segundo corte, nivel 2: respuesta abierta</b><small>Árboles, AVL y hashing sin opciones</small></span>${scoreBadge('q2')}</a><a class="unit-row" href="#codigo"><span class="idx">N3</span><span><b>Punto de código</b><small>Escribes la solución y se califica sola</small></span><span></span></a><a class="unit-row" href="#parcial"><span class="idx">MP</span><span><b>Modo parcial</b><small>Simulacro con cronómetro, uno por cada corte</small></span><span></span></a><a class="unit-row" href="#arboles"><span class="idx">Á</span><span><b>Diseñador de árboles</b><small>Simulador y retos para dibujar montículos y árboles</small></span><span></span></a></div>
<h2>Cómo se mide el costo</h2>
<p>Se cuenta cada operación elemental como 1 (asignar, comparar, sumar) y se arma f(N). Luego se queda el término dominante: f(N) = 2 + 4·log₂N + 1 → [[O(log₂N)]].</p>
<ul><li>Un ciclo de N vueltas con c operaciones aporta c·N.</li><li>Dos ciclos anidados con j desde i+1 aportan N(N−1)/2.</li><li>Un ciclo que parte el problema a la mitad aporta log₂N.</li></ul>
${tbl(['Complejidad','N = 100','N = 1.000.000'],[
['[[O(1)]]','1','1'],['[[O(log₂N)]]','≈ 7','≈ 20'],['[[O(N)]]','100','1.000.000'],['[[O(N log N)]]','≈ 664','≈ 20.000.000'],['[[O(N²)]]','10.000','10¹²']])}
<p><b>Análisis amortizado:</b> si N operaciones cuestan O(N) en total, cada una cuesta O(1) en promedio, aunque alguna individual cueste más.</p>
`;


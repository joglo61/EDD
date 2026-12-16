/* ============ Unidad 10 (segundo corte): análisis del hashing, suma S y diccionarios ============ */
UNITS.push(
{
id:'u10', num:'10', corte:2, title:'Análisis del hashing, suma S y diccionarios', short:'Hashing, suma S, dicts',
lead:'El hashing cuesta [[O(1)]] esperado y amortizado. Con eso, la intersección y el problema de suma S bajan a [[O(N)]], y un diccionario cuenta ocurrencias en una sola pasada.',
body: () => `
<h2>1. Por qué el hashing es O(1)</h2>
<p>Teorema de Carter y Wegman (1979): con una buena función hash, todas las operaciones cuestan [[O(1)]]. La letra pequeña: es un valor <b>esperado</b> y <b>amortizado</b>, para cualquier conjunto de datos.</p>
<p>Se analiza la operación más cara: una <b>búsqueda que no encuentra</b> la clave x en el conjunto S. Cuesta [[O(1)]] por evaluar h(x), más el largo L de la lista de A[h(x)].</p>
<ol>
<li>L es una variable aleatoria: depende de h. Medir su valor esperado de golpe es difícil.</li>
<li>Se descompone: para cada y de S, sea Z<sub>y</sub> = 1 si h(y) = h(x) y 0 si no. Entonces L = suma de todos los Z<sub>y</sub>.</li>
<li>Por linealidad, E[L] = suma de E[Z<sub>y</sub>].</li>
<li>E[Z<sub>y</sub>] = Pr(h(x) = h(y)) = 1/M.</li>
<li>Hay |S| sumandos, así que <b>E[L] = |S| / M</b>.</li></ol>
<p>Ese cociente es la <b>densidad</b> (o factor de carga) α = |S| / M. Si M = 2·|S|, entonces α = 0,5: la lista promedio tiene menos de un elemento.</p>
<h3>Cuando la tabla se llena</h3>
<p>Al insertar, α crece y las listas se alargan. La solución: cuando α pasa un valor constante α<sub>max</sub>, se <b>agranda el arreglo</b> y todos los elementos se <b>re-hashean</b> a sus nuevas posiciones.</p>
<ul><li>Un redimensionamiento cuesta [[O(N)]]. Una inserción suelta, en el peor escenario, cuesta [[O(N)]].</li>
<li>Igual que en los arreglos dinámicos, insertar N elementos cuesta [[O(N)]] en total. Cada inserción cuesta [[O(1)]] <b>amortizado</b>.</li></ul>
${tbl(['Operación en una tabla hash','Esperado / amortizado','Peor caso'],[
['Buscar','[[O(1)]]','[[O(N)]]'],
['Insertar','[[O(1)]] amortizado','[[O(N)]]'],
['Borrar','[[O(1)]]','[[O(N)]]']])}

<h2>2. Intersección de conjuntos</h2>
<p>A tiene M elementos y B tiene N (M ≥ N). No hace falta que sean conjuntos: pueden ser listas. Se vuelve A un conjunto y se consulta cada elemento de B:</p>
${code(`def interseccion(A, B):
    A = set(A)            # O(M)
    C = set()
    for x in B:           # N vueltas
        if x in A:        # O(1)
            C.add(x)      # O(1)
    return C`)}
<p>Costo: 1 + M + N·(1 + 1) → [[O(M + N)]]. Con listas y <code>in</code> sería [[O(M·N)]].</p>
<p>Si la intersección sale vacía, A y B son <b>disyuntos</b>.</p>

<h2>3. Problema suma S (dos números)</h2>
<p>Dado un arreglo A sin ordenar de N enteros no repetidos y un valor S, contar las parejas (Ai, Aj), con i ≠ j, tales que Ai + Aj = S.</p>
<p><b>Ejemplo:</b> A = 4, 2, 8, 1, 9, 6, 7, 3, 5 y S = 10. Respuesta: 4 (1 y 9, 2 y 8, 3 y 7, 4 y 6).</p>
${tbl(['Solución','Idea','Costo'],[
['1. Fuerza bruta','Dos ciclos: todas las parejas i &lt; j','[[O(N²)]] (N(N−1)/2 sumas)'],
['2. Ordenar y búsqueda binaria','sort(A); para cada Ai buscar S − Ai con binaria','[[O(N log₂N)]]'],
['3. Hashing','B = set(A); para cada Ai preguntar si S − Ai está en B','[[O(N)]]']])}
${code(`def dos_suma_s(A, S):
    c = 0
    B = set(A)                       # O(N)
    for x in A:                      # N vueltas
        if 2 * x != S and (S - x) in B:   # O(1)
            c += 1
    return c // 2`)}
<p>Dos detalles:</p>
<ul><li><code>2 * x != S</code>: si x es justo S/2, su «pareja» sería él mismo y i = j no vale. (La clase escribe <code>Ai ≠ S/2</code>; con enteros, <code>2*x != S</code> evita decimales.)</li>
<li><code>c // 2</code>: cada pareja se cuenta dos veces, una desde cada extremo.</li></ul>

${LAB_PAIRS()}

<h2>4. Diccionarios</h2>
<p>Un diccionario es un conjunto donde cada clave única lleva asociada otra información, el <b>valor</b>: un entero, otro tipo primitivo, un objeto o hasta otra estructura. Por dentro es la misma tabla hash: la lista de cada posición guarda parejas clave → valor.</p>
${tbl(['Estructura','Indexación','Inserción','Modificación','Borrado','Búsqueda'],[
['Diccionario','No aplica','[[O(1)]]','[[O(1)]] (borrado + inserción, o cambiar el valor de la clave)','[[O(1)]]','[[O(1)]]']])}
<p class="note">Todos son valores amortizados, igual que en el conjunto.</p>
${code(`a = dict()
b = {}                                  # {} vacío es un dict, no un set

a[1001] = 'Pedro Perez'                 # insertar
a[3003] = 'Maria Moreno'
a[2002] = 'Carlos Cardona'
b['camino'] = ['sendero', 'ruta']       # el valor puede ser una lista
b['cumbre'] = ['cima', 'cresta']

print(4004 in a)       # False: busca por clave, O(1)
print('camino' in b)   # True
print(a[3003])         # Maria Moreno
# print(b['lago'])     # KeyError: la clave no existe
a.pop(2002)            # borrar la clave 2002
print(list(a.keys()))  # [1001, 3003]
print(list(b.values()))# [['sendero', 'ruta'], ['cima', 'cresta']]`)}
<p>Las claves deben ser <b>hasheables</b> (int, str, tuple), igual que en un conjunto. Los valores pueden ser cualquier cosa.</p>

<h2>5. Conteo de ocurrencias</h2>
<p>Dado un arreglo de N elementos, ¿cuántas veces aparece cada uno? Es el uso estrella del diccionario: la clave es el elemento y el valor es el contador.</p>
${code(`def conteo(A):
    ocurrencias = dict()
    for elm in A:                      # N vueltas
        if elm not in ocurrencias:     # ¿está la clave? O(1)
            ocurrencias[elm] = 1       # primera vez
        else:
            ocurrencias[elm] += 1      # una más
    return ocurrencias`)}
<p>Costo: 1 + 1 + N·(1 + 1′ + 1 + 1) → [[O(N)]] (la comilla marca el costo amortizado). La forma corta es <code>ocurrencias[elm] = ocurrencias.get(elm, 0) + 1</code>.</p>
<h3>Ejemplo: las letras con más ocurrencias de un texto</h3>
${code(`texto = 'lorem ipsum dolor sit amet, consectetur adipiscing elit'
frec = dict()
mayor = 1
especiales = ' .,'

for letra in texto:
    if letra not in especiales:
        if letra not in frec:
            frec[letra] = 1
        else:
            frec[letra] += 1
        if frec[letra] > mayor:        # se va guardando el máximo
            mayor = frec[letra]

for k in frec.keys():                  # segunda pasada: las que igualan el máximo
    if frec[k] == mayor:
        print(k, mayor)`)}
<p>Son dos pasadas: una para contar y otra por las claves distintas. Total [[O(N)]].</p>

${LAB_DICT()}

<h2>6. Ejercicio: rango suma S</h2>
<p>Dado un arreglo A de N enteros, ¿existe un <b>rango</b> (sección continua) cuya suma sea exactamente S? Si hay varios, se imprime el de menor j (índice de inicio) y, para ese j, el menor k ≥ j (índice final). Si no hay, <code>no existe</code>.</p>
<p><b>Ejemplo:</b> N = 6, S = 16 y A = 1, 2, 3, 5, 8, 13. Salida: <code>2 4</code> (3 + 5 + 8 = 16).</p>
<h3>Solución 1: fuerza bruta, O(N²)</h3>
<p>Para cada inicio j se van sumando elementos hacia la derecha hasta dar S. Dos ciclos anidados: N(N−1)/2 sumas.</p>
${code(`N, S = map(int, input().split())
A = tuple(map(int, input().split(', ')))
existe = False
for j in range(N):
    suma = 0
    for k in range(j, N):
        suma += A[k]
        if suma == S:
            print(j, k)
            existe = True
            break
    if existe:
        break
if not existe:
    print('no existe')`)}
<h3>Solución 2: sumas acumuladas y diccionario, O(N)</h3>
<p>Sea suma el acumulado hasta k. Un rango j..k suma S exactamente cuando <b>suma<sub>k</sub> − suma<sub>j−1</sub> = S</b>, es decir, cuando el acumulado de hace unas vueltas era <code>suma − S</code>. Entonces se guarda cada acumulado en un diccionario (acumulado → índice) y en cada vuelta se pregunta si <code>suma − S</code> ya está: búsqueda de [[O(1)]].</p>
${code(`N, S = map(int, input().split())
A = tuple(map(int, input().split(', ')))
existe = False
suma = 0
acumulado = {0: -1}                  # antes del índice 0 el acumulado es 0
for k in range(N):
    suma += A[k]
    if suma - S in acumulado:        # ¿hubo un acumulado que lo deja en S?
        j = acumulado[suma - S] + 1  # el rango empieza justo después de él
        print(j, k)
        existe = True
        break
    acumulado[suma] = k
if not existe:
    print('no existe')`)}

${LAB_RANGO()}

<p class="note"><b>Ojo con la solución de las diapositivas.</b> Guarda <code>acumulado[suma] = k</code> <b>antes</b> de preguntar y no inicia con <code>{0: -1}</code>. Así falla con un rango que empieza en el índice 0 (A = [5], S = 5 imprime «no existe») y con S = 0 se «encuentra» a sí mismo. La versión de arriba pregunta primero y guarda después. Además, con valores negativos pueden existir varios rangos y la solución de hashing devuelve el que termina primero, no necesariamente el de menor j; con valores positivos el rango es único y no hay ambigüedad.</p>
`,
quiz:[
{q:'Según el teorema de Carter y Wegman, las operaciones de una tabla hash cuestan O(1). ¿Qué tipo de valor es ese O(1)?', o:['Peor caso garantizado','Valor esperado y amortizado','Mejor caso únicamente','Solo vale si no hay colisiones'], a:1, w:'Es esperado y amortizado, para cualquier conjunto de datos. El peor caso sigue siendo O(N).'},
{q:'Buscar una clave x que NO está en la tabla con encadenamiento cuesta:', o:['O(1) siempre','O(1) más el largo de la lista de A[h(x)]','O(M) siempre','O(log N)'], a:1, w:'Se evalúa h(x) y se recorre toda la lista de esa posición sin encontrarla.'},
{q:'Si L es el largo de la lista de A[h(x)], ¿cuánto vale su valor esperado E[L]?', o:['1','|S| / M','M / |S|','log |S|'], a:1, w:'L es suma de |S| variables Z_y, cada una con esperado 1/M: E[L] = |S|/M.'},
{q:'M = 2·|S|. ¿Cuánto vale la densidad α?', o:['2','1','0,5','0,25'], a:2, w:'α = |S| / M = |S| / (2|S|) = 0,5.'},
{q:'¿Qué se hace cuando la densidad α supera el máximo permitido?', o:['Se ordena el arreglo','Se agranda el arreglo y se re-hashean los elementos','Se borra la mitad de las claves','Se cambia a una lista'], a:1, w:'El arreglo crece y cada elemento se recoloca con h. Un redimensionamiento cuesta O(N).'},
{q:'Una inserción individual puede costar O(N) por un redimensionamiento. ¿Por qué se dice O(1)?', o:['Porque el redimensionamiento es gratis','Porque amortizado, N inserciones cuestan O(N) en total','Porque nunca ocurre','Porque se usa búsqueda binaria'], a:1, w:'Pasa igual que con los arreglos dinámicos: el costo grande ocurre pocas veces y se reparte.'},
{q:'A tiene M elementos y B tiene N. interseccion(A, B) convierte A en set y recorre B. ¿Su costo?', o:['O(M · N)','O(M + N)','O(N log M)','O(min(M, N))'], a:1, w:'Construir el set cuesta M; cada una de las N consultas y adiciones cuesta O(1).'},
{q:'Dos conjuntos son disyuntos cuando:', o:['Son iguales','Uno contiene al otro','Su intersección es vacía','Su unión es vacía'], a:2, w:'Disyuntos: no comparten ningún elemento.'},
{q:'Suma S con dos ciclos anidados (todas las parejas i < j) cuesta:', o:['O(N)','O(N log N)','O(N²)','O(2^N)'], a:2, w:'Son N(N−1)/2 sumas.'},
{q:'Suma S: ordenar A y buscar S − Ai con búsqueda binaria para cada Ai cuesta:', o:['O(N)','O(N log₂N)','O(N²)','O(log N)'], a:1, w:'Ordenar es N log N y N búsquedas binarias suman otro N log N.'},
{q:'Suma S con set: ¿por qué se pregunta Ai ≠ S/2 antes de buscar S − Ai?', o:['Para ahorrar memoria','Para no emparejar un elemento consigo mismo (i = j)','Porque S/2 no puede estar en el set','Para que el set quede ordenado'], a:1, w:'Si Ai = S/2, su complemento es él mismo y la pareja usaría el mismo índice dos veces.'},
{q:'Suma S con set cuenta c vueltas y devuelve c // 2. ¿Por qué se divide por 2?', o:['Porque N es par','Porque cada pareja se cuenta una vez desde cada extremo','Porque el set guarda la mitad','Es un error de las diapositivas'], a:1, w:'La pareja (1, 9) se encuentra al mirar el 1 y otra vez al mirar el 9.'},
{q:'A = [4, 2, 8, 1, 9, 6, 7, 3, 5] y S = 10. ¿Cuántas parejas devuelve la solución con set?', o:['4','5','8','9'], a:0, w:'Las parejas son 1+9, 2+8, 3+7 y 4+6. El 5 no cuenta: 5 + 5 usaría el mismo elemento. Antes de dividir, c vale 8.'},
{q:'Con la solución con set, A = [6, 4, 5, 5, 0] y S = 10... ¿qué pasa con el 5?', o:['Se empareja con el otro 5','Se descarta porque 2·5 = S','Causa un KeyError','Cuenta como pareja con el 0'], a:1, w:'Se descarta: 2·5 = S. (Además el enunciado dice que A no tiene repetidos.) Sale 1 (6 + 4).'},
{q:'¿Qué se obtiene al escribir b = {} en Python?', o:['Un conjunto vacío','Un diccionario vacío','Una lista vacía','Un error'], a:1, w:'Las llaves vacías son un dict. Un set vacío se escribe set().'},
{q:'a = {1001: "Pedro"}. ¿Qué ocurre con print(a[2002])?', o:['Imprime None','Imprime 0','KeyError','Imprime una cadena vacía'], a:2, w:'Indexar con una clave inexistente da KeyError. a.get(2002) devolvería None.'},
{q:'texto = "sol sol lol". Contando letras (sin espacios) con un dict, ¿cuál es el diccionario final?', o:['{"s": 2, "o": 3, "l": 4}','{"s": 2, "o": 3, "l": 3}','{"s": 4, "o": 3, "l": 2}','{"s": 2, "o": 2, "l": 2}'], a:0, w:'s: 2, o: 3, l: 4 (sol, sol, lol). Las claves quedan en orden de primera aparición: s, o, l.'},
{q:'Contar las ocurrencias de cada elemento de una lista de N con un diccionario cuesta:', o:['O(1)','O(log N)','O(N)','O(N²)'], a:2, w:'Una pasada de N vueltas, cada una con búsqueda y actualización de O(1).'},
{q:'Rango suma S, solución 2: en cada vuelta se calcula suma (el acumulado) y se pregunta si ____ está en el diccionario.', o:['suma + S','suma - S','S - 1','suma * S'], a:1, w:'Si hubo un acumulado igual a suma − S, lo que sumaron los elementos después de él es justo S.'},
{q:'A = [1, 2, 3, 5, 8, 13] y S = 16. ¿Qué imprime la solución 2 del rango suma S?', o:['2 4','1 4','3 5','no existe'], a:0, w:'Acumulados 1, 3, 6, 11, 19. En k = 4, 19 − 16 = 3 estaba en k = 1, así que j = 2: A[2..4] = 3 + 5 + 8.'},
{q:'Rango suma S: solución 1 (dos ciclos) y solución 2 (diccionario) cuestan, respectivamente:', o:['O(N) y O(N²)','O(N²) y O(N)','O(N log N) y O(N)','O(N²) y O(N log N)'], a:1, w:'La primera prueba todos los inicios j; la segunda hace una pasada con búsquedas de O(1).'}
]
}
);

Object.assign(QHINTS2, {
'u10-2': "# E[Z_y] = 1/M para cada uno de los |S| elementos\nS_tam, M = 12, 24\nprint(S_tam * (1 / M))   # E[L] = |S| / M",
'u10-3': "S_tam = 10\nM = 2 * S_tam\nprint(S_tam / M)   # α = |S| / M",
'u10-6': "def interseccion(A, B):\n    A = set(A)          # O(M)\n    C = set()\n    for x in B:         # N vueltas\n        if x in A:      # O(1)\n            C.add(x)\n    return C",
'u10-10': "A = [4, 2, 8, 1, 9, 6, 7, 3, 5]\nS = 10\nprint([x for x in A if 2 * x == S])   # el único elemento que sería pareja de sí mismo",
'u10-11': "A = [4, 2, 8, 1, 9, 6, 7, 3, 5]\nS = 10\nB = set(A)\nc = sum(1 for x in A if 2 * x != S and S - x in B)\nprint(c, c // 2)",
'u10-12': "A = [4, 2, 8, 1, 9, 6, 7, 3, 5]\nS = 10\nB = set(A)\nc = sum(1 for x in A if 2 * x != S and S - x in B)\nprint(c // 2)",
'u10-13': "A = [6, 4, 5, 5, 0]\nS = 10\nB = set(A)\nprint(sum(1 for x in A if 2 * x != S and S - x in B) // 2)",
'u10-14': "print(type({}), type(set()))",
'u10-15': "a = {1001: 'Pedro'}\nprint(a.get(2002))   # None\n# print(a[2002])     # KeyError",
'u10-16': "d = {}\nfor ch in 'solsollol'.replace(' ', ''):\n    d[ch] = d.get(ch, 0) + 1\nprint(d)",
'u10-18': "A = [1, 2, 3, 5, 8, 13]\nS = 16\nsuma = 0\nfor k, a in enumerate(A):\n    suma += a\n    print(k, suma, suma - S)",
'u10-19': "A = [1, 2, 3, 5, 8, 13]\nS = 16\nsuma = 0\nacumulado = {0: -1}\nfor k in range(len(A)):\n    suma += A[k]\n    if suma - S in acumulado:\n        print(acumulado[suma - S] + 1, k)\n        break\n    acumulado[suma] = k"
});

/* ============ Unidad 11 (segundo corte): grafos ============ */
UNITS.push(
{
id:'u11', num:'11', corte:2, title:'Grafos: recorridos, saltos y componentes', short:'Grafos',
lead:'Un grafo son nodos y aristas. Con una cola (BFS) o una pila (DFS) se recorre en [[O(N + M)]], se miden saltos mínimos y se cuentan componentes conectados.',
body: () => `
<h2>1. Qué es un grafo</h2>
<p>Un grafo tiene dos componentes:</p>
<ul><li>Un conjunto de <b>nodos</b> (o vértices), V.</li>
<li>Un conjunto de <b>aristas</b> (o arcos), E. Cada arista conecta únicamente <b>dos</b> vértices.</li></ul>
<p>Formalmente, G = (V, E), con <b>N = |V|</b> y <b>M = |E|</b>. Si se considera la dirección de las aristas, el grafo es <b>dirigido</b>; si no, es <b>no dirigido</b>. Ejemplos: un mapa de ciudades con distancias, una red social (800 usuarios y 4000 amistades: N = 800, M = 4000).</p>

<h2>2. Recorridos: BFS y DFS</h2>
<p>Dado un nodo de partida y respetando las aristas, el objetivo es explorar tantos nodos como sea posible.</p>
${tbl(['','BFS (búsqueda en amplitud)','DFS (búsqueda en profundidad)'],[
['Explora por','Capas (primero los vecinos, luego los vecinos de los vecinos)','Trayectos (se mete hasta el fondo antes de volver)'],
['Estructura','Cola (<code>deque</code>)','Pila (una lista)'],
['Marca visitado','Al <b>encolar</b>','Al <b>desapilar</b>'],
['Costo','[[O(N + M)]]','[[O(N + M)]]']])}
${code(`from collections import deque

def bfs(e, a):                  # e: dict nodo -> set de vecinos
    visitado = {a}
    q = deque([a])
    orden = []
    while q:
        u = q.popleft()
        orden.append(u)
        for v in sorted(e[u]):
            if v not in visitado:
                visitado.add(v)   # se marca al encolar
                q.append(v)
    return orden

def dfs(e, a):
    visitado = set()
    s = [a]
    orden = []
    while s:
        u = s.pop()
        if u not in visitado:     # se marca al desapilar
            visitado.add(u)
            orden.append(u)
            for v in sorted(e[u]):
                if v not in visitado:
                    s.append(v)
    return orden`)}
<p>¿Por qué [[O(N + M)]]? Cada nodo entra una vez a la cola (o se procesa una vez en la pila): N. Cada arista se mira una vez desde cada extremo: 2M. (En el DFS un nodo puede apilarse varias veces, pero se procesa solo la primera vez.)</p>
<p class="note">Con <code>sorted(e[u])</code> el orden de salida es siempre el mismo. Sin <code>sorted</code>, el orden de un conjunto no está garantizado.</p>

<h2>3. Cantidad mínima de saltos</h2>
<p>Dado un nodo de partida, ¿cuántas aristas hay que cruzar, como mínimo, para llegar a cada nodo? Es un BFS que guarda <code>hops</code>: el que descubre a v lo hace desde u, así que <code>hops[v] = hops[u] + 1</code>. Como el BFS avanza por capas, la primera vez que se llega a un nodo es por el camino más corto. Costo: [[O(N + M)]].</p>
${code(`def saltos(e, a):
    hops = {a: 0}
    q = deque([a])
    while q:
        u = q.popleft()
        for v in e[u]:
            if v not in hops:        # 'hops' hace de visitado
                hops[v] = hops[u] + 1
                q.append(v)
    return hops`)}
<p>Los nodos que no aparecen en <code>hops</code> son inalcanzables desde a.</p>

${LAB_GRAFO()}

<h2>4. Componentes conectados</h2>
<p>Un <b>componente conectado</b> es un subgrafo donde se puede ir de cualquier nodo a cualquier otro. ¿Cuántos hay? Se recorren todos los nodos; cada vez que se encuentra uno sin visitar, es un componente nuevo: se cuenta y se recorre completo con DFS (o BFS), marcando todo lo que alcance.</p>
${code(`def componentes(e):
    visitado = set()
    c = 0
    for a in e:                     # N nodos
        if a not in visitado:
            c += 1                  # nodo nuevo: otro componente
            s = [a]
            while s:
                u = s.pop()
                if u not in visitado:
                    visitado.add(u)
                    for v in e[u]:
                        if v not in visitado:
                            s.append(v)
    return c`)}
<p>Cada nodo y cada arista se procesan una vez en total: [[O(N + M)]], no [[O(N · (N + M))]].</p>

<h2>5. Cómo guardar un grafo</h2>
${tbl(['Implementación','Memoria','¿Hay arista (a, b)?','Cuándo'],[
['Matriz de adyacencia (N × N de 0 y 1)','[[O(N²)]]','[[O(1)]]','Grafo denso y N pequeño. Hay que guardar aparte qué nodo es cada índice'],
['Diccionario de conjuntos (nodo → set de vecinos)','[[O(N + M)]]','[[O(1)]] amortizado','Grafo poco denso. Los nodos pueden llamarse como sea (letras, nombres)']])}
${code(`e = dict()
e['A'] = set(['C', 'H'])
e['C'] = set(['A', 'F', 'H', 'S'])
e['F'] = set(['C', 'S'])
e['H'] = set(['A', 'C', 'S'])
e['S'] = set(['H', 'C', 'F'])
# no dirigido: si 'A' tiene a 'C', 'C' tiene a 'A'

# construir leyendo aristas
e = {}
for _ in range(M):
    a, b = input().split()
    e.setdefault(a, set()).add(b)
    e.setdefault(b, set()).add(a)`)}
<p>Los atributos de cada nodo que pide un algoritmo (<code>visited</code>, <code>hops</code>, ...) van en otro diccionario: nodo → objeto. Es la versión de la clase con <code>class Node</code>. Para ejercicios cortos basta con un diccionario <code>hops</code> o un conjunto <code>visitado</code>.</p>
${code(`class Node():
    def __init__(self):
        self.visited = False
        self.hops = 0

v = dict()
for k in e.keys():
    v[k] = Node()       # un objeto por nodo`)}

<h2>6. Ejercicio: seis grados de separación</h2>
<p>Una red social con N usuarios (0 a N−1) y M relaciones no dirigidas. Para cada una de Q consultas (A, B), decir <code>si</code> si existe una cadena de <b>no más de seis</b> relaciones que los conecte, o <code>no</code> si no.</p>
<p><b>Ejemplo:</b> entrada <code>6 4 4</code>, aristas 0-1, 1-2, 3-4, 4-5, consultas 0 2, 0 3, 3 5, 4 4. Salida: <code>si</code>, <code>no</code>, <code>si</code>, <code>si</code>.</p>
<p>Solución: grafo con diccionario de conjuntos y, por consulta, un BFS desde A. Si B está a 6 saltos o menos, <code>si</code>. Costo: [[O(Q · (M + N))]].</p>
${code(`from collections import deque

N, M, Q = map(int, input().split())
e = {i: set() for i in range(N)}
for _ in range(M):
    a, b = map(int, input().split())
    e[a].add(b)
    e[b].add(a)

for _ in range(Q):
    a, b = map(int, input().split())
    hops = {a: 0}
    q = deque([a])
    while q:
        u = q.popleft()
        for v in e[u]:
            if v not in hops:
                hops[v] = hops[u] + 1
                q.append(v)
    print('si' if b in hops and hops[b] <= 6 else 'no')`)}
<p class="note"><b>Ojo con la solución de las diapositivas.</b> Crea un objeto Node con <code>hops = 0</code> para todos y pregunta <code>v[B].hops &lt;= 6</code>. Un nodo al que el BFS nunca llegó conserva ese 0, así que responde <code>si</code> aunque no haya camino. Con el ejemplo de la propia diapositiva (consulta 0 3) imprime <code>si</code> y la salida esperada es <code>no</code>. Además, <code>e</code> solo tiene los nodos con alguna arista: consultar un usuario sin relaciones da KeyError. La versión de arriba crea todos los nodos y usa <code>b in hops</code>. Otra salida es iniciar <code>hops</code> en infinito (<code>math.inf</code>), que las diapositivas importan pero no usan.</p>
`,
quiz:[
{q:'Formalmente, un grafo G es:', o:['Una lista de nodos','Una tupla (V, E): vértices y aristas','Un árbol con ciclos','Una matriz de enteros'], a:1, w:'G = (V, E), con N = |V| y M = |E|.'},
{q:'Una red social tiene 800 usuarios y 4000 amistades. ¿Cuánto valen N y M?', o:['N = 4000, M = 800','N = 800, M = 4000','N = 800, M = 800','N = 4000, M = 4000'], a:1, w:'N cuenta los nodos (usuarios) y M las aristas (amistades).'},
{q:'¿Qué diferencia a un grafo dirigido de uno no dirigido?', o:['El número de nodos','Si las aristas tienen dirección','Si tiene ciclos','Si es conexo'], a:1, w:'En el dirigido, la arista (a, b) no implica la arista (b, a).'},
{q:'¿Qué estructura usa el BFS?', o:['Una pila','Una cola','Un heap','Un árbol AVL'], a:1, w:'La cola respeta el orden de descubrimiento y por eso explora por capas.'},
{q:'¿Qué estructura usa el DFS iterativo?', o:['Una cola','Una pila','Un conjunto ordenado','Una matriz'], a:1, w:'La pila sigue un trayecto hasta el fondo antes de volver.'},
{q:'La complejidad de BFS y de DFS sobre un grafo de N nodos y M aristas es:', o:['O(N)','O(M · N)','O(N + M)','O(N²)'], a:2, w:'Cada nodo se procesa una vez y cada arista se mira una vez desde cada extremo.'},
{q:'En el BFS, ¿cuándo se marca un nodo como visitado?', o:['Al sacarlo de la cola','Al meterlo en la cola','Al terminar todo el recorrido','Nunca'], a:1, w:'Se marca al encolar, para no meter el mismo nodo dos veces. En el DFS se marca al desapilar.'},
{q:'Grafo no dirigido con aristas A-C, A-H, C-F, C-H, C-S, F-S, H-S. BFS desde A visitando vecinos en orden alfabético. ¿Orden de visita?', o:['A C H F S','A H S F C','A C F H S','A C H S F'], a:0, w:'Sale A y entran C, H. Sale C y entran F, S (H ya estaba). Sale H, sale F, sale S.'},
{q:'Mismo grafo. DFS con pila desde A, apilando los vecinos en orden alfabético. ¿Orden de visita?', o:['A C F H S','A H S F C','A C H F S','A S H C F'], a:1, w:'Se apila C y H; sale H primero. Luego S, luego F y al final C.'},
{q:'Mismo grafo. BFS con saltos desde A. ¿Cuántos saltos hay hasta F?', o:['1','2','3','4'], a:1, w:'A → C → F (o A → H → S → F son 3, pero el mínimo es 2).'},
{q:'En el algoritmo de saltos mínimos, cuando u descubre a v se asigna:', o:['v.hops = 0','v.hops = u.hops','v.hops = u.hops + 1','v.hops = N'], a:2, w:'v queda una arista más lejos que u.'},
{q:'¿Por qué el BFS encuentra el camino con menos saltos?', o:['Porque ordena los nodos','Porque avanza por capas: la primera vez que llega a un nodo es por el camino más corto','Porque usa una pila','Porque revisa todos los caminos'], a:1, w:'Primero agota los nodos a 1 salto, luego a 2, etc.'},
{q:'Componentes conectados: ¿qué se hace cada vez que se encuentra un nodo sin visitar en el ciclo principal?', o:['Se borra','Se cuenta un componente nuevo y se recorre completo desde ese nodo','Se termina el algoritmo','Se pone su hops en 0 y se sigue'], a:1, w:'Ese nodo pertenece a un componente que aún no se contó.'},
{q:'Grafo con nodos 0 a 8 y aristas 0-1, 1-2, 0-2, 3-4, 5-6, 6-7. ¿Cuántos componentes conectados tiene?', o:['3','4','5','6'], a:1, w:'{0,1,2}, {3,4}, {5,6,7} y el nodo 8 solo.'},
{q:'La complejidad de contar componentes conectados con DFS sobre todo el grafo es:', o:['O(N + M)','O(N · (N + M))','O(N²)','O(M²)'], a:0, w:'Cada nodo y cada arista se procesan una sola vez en total, aunque haya varios recorridos.'},
{q:'¿Cuánta memoria usa una matriz de adyacencia de N nodos?', o:['O(N)','O(N + M)','O(N²)','O(M)'], a:2, w:'Una celda por cada pareja de nodos, haya arista o no.'},
{q:'¿Qué ventaja tiene guardar el grafo como diccionario de conjuntos?', o:['Memoria O(N + M) y nodos con cualquier nombre','Siempre es más rápido que la matriz','Ordena los vecinos solo','No necesita claves'], a:0, w:'Solo guarda las aristas que existen; consultar si hay una arista cuesta O(1) amortizado.'},
{q:'En un grafo no dirigido guardado como diccionario de conjuntos, al leer la arista (a, b) hay que:', o:['Agregar b a e[a] únicamente','Agregar b a e[a] y a a e[b]','Agregar a y b a e[0]','Crear una matriz nueva'], a:1, w:'La arista va en los dos sentidos.'},
{q:'Seis grados de separación: Q consultas, cada una con un BFS sobre N nodos y M aristas. ¿Complejidad?', o:['O(N + M)','O(Q · (M + N))','O(Q · N²)','O(Q + M + N)'], a:1, w:'Un BFS de O(N + M) por consulta.'},
{q:'En seis grados, si guardas hops = 0 para todos los nodos y preguntas hops[B] <= 6, ¿qué falla?', o:['Nada, funciona','Un nodo inalcanzable queda con 0 y responde si','Se desborda la cola','Los nodos repetidos'], a:1, w:'Hay que distinguir «no llegué» de «llegué a 0 saltos»: usa infinito, o pregunta b in hops.'},
{q:'¿Se pueden contar componentes conectados con BFS en vez de DFS?', o:['No, solo con DFS','Sí, cuesta lo mismo: O(N + M)','Sí, pero cuesta O(N²)','Solo en grafos dirigidos'], a:1, w:'Lo importante es marcar todo lo que alcance cada recorrido; la estructura da igual.'}
]
}
);

Object.assign(QHINTS2, {
'u11-3': "from collections import deque\nq = deque()\nq.append('A'); q.append('B')\nprint(q.popleft())   # sale primero el que entró primero",
'u11-4': "s = []\ns.append('A'); s.append('B')\nprint(s.pop())       # sale primero el último que entró",
'u11-7': "from collections import deque\ne = {'A': {'C', 'H'}, 'C': {'A', 'F', 'H', 'S'}, 'F': {'C', 'S'}, 'H': {'A', 'C', 'S'}, 'S': {'H', 'C', 'F'}}\nvis = {'A'}\nq = deque(['A'])\norden = []\nwhile q:\n    u = q.popleft()\n    orden.append(u)\n    for v in sorted(e[u]):\n        if v not in vis:\n            vis.add(v)\n            q.append(v)\nprint(orden)",
'u11-8': "e = {'A': {'C', 'H'}, 'C': {'A', 'F', 'H', 'S'}, 'F': {'C', 'S'}, 'H': {'A', 'C', 'S'}, 'S': {'H', 'C', 'F'}}\nvis = set()\ns = ['A']\norden = []\nwhile s:\n    u = s.pop()\n    if u not in vis:\n        vis.add(u)\n        orden.append(u)\n        for v in sorted(e[u]):\n            if v not in vis:\n                s.append(v)\nprint(orden)",
'u11-9': "from collections import deque\ne = {'A': {'C', 'H'}, 'C': {'A', 'F', 'H', 'S'}, 'F': {'C', 'S'}, 'H': {'A', 'C', 'S'}, 'S': {'H', 'C', 'F'}}\nhops = {'A': 0}\nq = deque(['A'])\nwhile q:\n    u = q.popleft()\n    for v in e[u]:\n        if v not in hops:\n            hops[v] = hops[u] + 1\n            q.append(v)\nprint(hops['F'])",
'u11-13': "aristas = [(0, 1), (1, 2), (0, 2), (3, 4), (5, 6), (6, 7)]\ne = {i: set() for i in range(9)}\nfor a, b in aristas:\n    e[a].add(b)\n    e[b].add(a)\nvis = set()\nc = 0\nfor a in e:\n    if a not in vis:\n        c += 1\n        s = [a]\n        while s:\n            u = s.pop()\n            if u not in vis:\n                vis.add(u)\n                s.extend(e[u] - vis)\nprint(c)",
'u11-19': "hops = {0: 0, 1: 1, 2: 2}   # el 3 nunca se alcanzó\nB = 3\nprint(hops.get(B, 0) <= 6, B in hops)"
});

/* ============ Unidad 12 (segundo corte): árboles de prefijos ============ */
const TABLA_CURSO = () => tbl(['Estructura','Inserción','Búsqueda','Borrado'],[
['Arreglo','[[O(N)]]','[[O(log N)]] si está ordenado; [[O(N)]] si no','[[O(N)]]'],
['Arreglo dinámico','[[O(1)]]′ si es al final','[[O(log N)]] si está ordenado; [[O(N)]] si no','[[O(1)]]′ si es al final'],
['Lista enlazada (y deque)','[[O(1)]] al inicio o al final; [[O(N)]] en otros casos','[[O(N)]]','[[O(1)]] al inicio o al final; [[O(N)]] en otros casos'],
['Cola','[[O(1)]] el push','[[O(N)]]','[[O(1)]] el pop'],
['Pila','[[O(1)]] el push','[[O(N)]]','[[O(1)]] el pop'],
['Montículo binario','[[O(log N)]]','[[O(N)]]','[[O(log N)]] si es la cima; [[O(N)]] en otros casos'],
['Árbol binario de búsqueda','[[O(N)]]','[[O(N)]]','[[O(N)]]'],
['Árbol AVL','[[O(log N)]]','[[O(log N)]]','[[O(log N)]]'],
['Conjunto (hashing)','[[O(1)]]′','[[O(1)]]','[[O(1)]]′'],
['Diccionario (hashing)','[[O(1)]]′','[[O(1)]]','[[O(1)]]′'],
['Grafo (según la diapositiva)','[[O(E)]]′','[[O(1)]]','[[O(1)]]′'],
['Árbol de prefijos','[[O(L)]]′','[[O(L)]]','[[O(L)]]′']]);

UNITS.push(
{
id:'u12', num:'12', corte:2, title:'Árboles de prefijos (tries)', short:'Tries',
lead:'Un trie guarda palabras a lo largo de sus ramas. Buscar, insertar y borrar cuestan [[O(L)]], con L el largo de la palabra y sin importar cuántas haya.',
body: () => `
<h2>1. Qué es un árbol de prefijos</h2>
<p>Un <b>árbol de prefijos</b> o <b>trie</b> (de <i>retrieval</i>) es un árbol, no necesariamente binario, con dos características:</p>
<ul><li>Cada nodo puede tener <b>cero o más hijos</b>.</li>
<li>Los elementos <b>no quedan guardados en los nodos</b>, sino a lo largo del camino que va de la raíz hacia abajo.</li></ul>
<p>Dado un alfabeto A (por ejemplo las letras a-z), se almacenan elementos formados por caracteres de A. El uso más común es un lemario, para buscar qué palabras comparten un prefijo (el autocompletar de un buscador).</p>
<p>Con las palabras PAZ, PERA, PAN, PERO, PEZ, PESO y PANA el árbol tiene una sola rama P y de ella salen A y E; cada letra es un nodo y cada palabra es un camino.</p>
<h3>¿Cómo saber si una rama es una palabra?</h3>
<p>PA está en el árbol (es el camino de PAZ), pero PA no es una palabra. Por eso:</p>
<ol><li>Cada nodo lleva un atributo de finalización <code>end</code> (<code>is_end_of_word</code>): True si el camino hasta ahí es una palabra completa.</li>
<li>La <b>raíz es un nodo vacío</b>: no representa ninguna letra.</li></ol>
${code(`class TrieNode:
    def __init__(self):
        self.children = {}            # letra -> TrieNode (un diccionario)
        self.is_end_of_word = False

class Trie:
    def __init__(self):
        self.root = TrieNode()        # raíz vacía
        self.count = 0                # cuántas palabras hay`)}
<p>Los hijos se guardan en un <b>diccionario</b>: consultar si una letra es hija cuesta [[O(1)]].</p>

${LAB_TRIE()}

<h2>2. Búsqueda e inserción</h2>
<p><b>Buscar</b> X: se parte de la raíz y se baja siguiendo cada carácter de X. Si en algún punto el carácter no es hijo, no está (False). Si se llega al final de X, se devuelve el <code>end</code> del nodo actual.</p>
<p><b>Insertar</b> X: igual, pero cuando el carácter no es hijo se <b>crea el nodo</b> y se sigue. Al terminar X, se pone <code>end = True</code>.</p>
${code(`def insert(self, word):
    node = self.root
    for char in word:
        if char not in node.children:
            node.children[char] = TrieNode()
        node = node.children[char]
    if not node.is_end_of_word:       # evita contar dos veces la misma palabra
        node.is_end_of_word = True
        self.count += 1

def search(self, word):
    node = self.root
    for char in word:
        if char not in node.children:
            return False
        node = node.children[char]
    return node.is_end_of_word          # PE existe como camino, pero end es False

def startsWithPrefix(self, prefix):
    node = self.root
    for char in prefix:
        if char not in node.children:
            return False
        node = node.children[char]
    return len(node.children) > 0       # hay palabras más largas con ese prefijo`)}
<p>Ambas cuestan [[O(L)]], con L el largo de la palabra e <b>independiente</b> de cuántas palabras (N) haya en el árbol. Una lista de N palabras tarda [[O(N)]] en buscar; el trie no. La inserción es [[O(L)]] amortizado por los nodos que se crean.</p>
<p class="note"><code>startsWithPrefix</code> devuelve True solo si el prefijo tiene <b>hijos</b>: es un prefijo de una palabra más larga. Si en el trie solo está <code>mar</code>, <code>startsWithPrefix('mar')</code> da False.</p>
<h3>Con conteo de elementos</h3>
<p>Si además se quiere la frecuencia de cada palabra, se cambia el booleano por un contador <code>cant</code> (0 si el nodo no cierra ninguna palabra). Insertar PAR, PAN, PEZ, PAR deja <code>cant = 2</code> en PAR y 1 en PAN y PEZ. El atributo <code>end</code> queda redundante (<code>cant &gt; 0</code>), pero se puede mantener.</p>

<h2>3. Borrado</h2>
<p>Al borrar X hay tres escenarios:</p>
${tbl(['Caso','Qué se hace','Ejemplo (palabras: PAZ PERA PAN PERO PEZ PESO PANA)'],[
['1. X no está en el árbol','El árbol no se modifica','Borrar PAS'],
['2. X está y su nodo final tiene hijos (es prefijo de otras)','Solo se cambia <code>end</code> a False','Borrar PAN: sigue existiendo PANA'],
['3. X está y su nodo final no tiene hijos','Se borran sus nodos de atrás hacia adelante hasta llegar a uno que sea terminal o tenga otros hijos','Borrar PEZ: se quita la Z y se detiene en E, que tiene más hijos. Borrar PERA: se quita la A y se detiene en R, que tiene a O']])}
${code(`def delete(self, word):
    q = deque()
    node = self.root
    for char in word:
        if char not in node.children:
            return False                # caso 1
        else:
            q.append(node)              # se guarda el camino de ida
            node = node.children[char]
    if len(node.children) > 0:
        node.is_end_of_word = False     # caso 2
    else:                               # caso 3
        for char in word[::-1]:         # de la última letra hacia atrás
            node = q.pop()
            node.children.pop(char)
            if node.is_end_of_word or len(node.children) > 0:
                break
        self.count -= 1
        return True`)}
<p>Costo: [[O(L)]], igual que la búsqueda.</p>

<h2>4. Elementos que comparten un prefijo</h2>
<p>Para listar las palabras que empiezan con X: 1) encontrar el nodo final q de X, y 2) hacer un DFS desde q, armando la palabra y agregándola cuando un nodo es terminal.</p>
${code(`def _traverseRecursively(self, node, current_word, words_list):
    if node.is_end_of_word:
        words_list.append(current_word)
    for char, child_node in node.children.items():
        self._traverseRecursively(child_node, current_word + char, words_list)

def traverse(self):                     # todas las palabras (prefijo vacío)
    words_list = []
    self._traverseRecursively(self.root, '', words_list)
    return words_list`)}
<p>Con X = PE el DFS arranca en el nodo de PE y encuentra PERA, PERO, PESO, PEZ. Costo: [[O(L + E)]], con L el largo de X y E la cantidad de elementos con X de prefijo. Con X vacío es [[O(N)]]: se recorre todo el árbol.</p>
<p class="note">El orden de la lista sale de los diccionarios: las letras se visitan en el orden en que se insertaron, no en orden alfabético. Con PAZ insertada antes que PAN, el recorrido da PAZ antes que PAN.</p>

<h2>5. Prueba de escritorio de la clase</h2>
${code(`a = Trie()
palabras = ['maria', 'mar', 'marca', 'marte']
for p in palabras:
    a.insert(p)

print(a.search('marte'))            # True
print(a.search('mano'))             # False: la 'n' no es hija de la 'a' → mano no está
print(a.startsWithPrefix('ma'))     # True
a.delete('maria')                   # caso 3: se quitan la 'a' y la 'i'; la 'r' tiene más hijos
print(a.search('maria'))            # False
print(a.count)                      # 3
print(a.traverse())                 # ['mar', 'marca', 'marte']`)}
<p class="note"><b>Ojo con el borrado de la clase.</b> Cuando el nodo tiene hijos (caso 2), el método cambia <code>end</code> a False pero <b>no resta de <code>count</code></b> y no devuelve nada. Con <code>insert('mar'); insert('maria'); delete('mar')</code> queda <code>count = 2</code> aunque solo existe una palabra. La prueba de la diapositiva no lo muestra porque borra un nodo hoja (caso 3). Si el parcial pide el valor de <code>count</code>, trázalo con el código tal como está; para corregirlo basta con restar 1 y devolver True también en el caso 2 si la palabra existía (<code>end</code> era True).</p>

<p class="note">El resumen de todo el curso (una tabla con todas las estructuras) está en la pestaña <a href="#curso">Resumen del curso</a>.</p>
`,
quiz:[
{q:'«Trie» viene de retrieval. ¿Qué es un árbol de prefijos?', o:['Un árbol binario ordenado por prefijos','Un árbol donde cada nodo puede tener cero o más hijos y las palabras quedan a lo largo de los caminos','Un heap de cadenas','Una tabla hash de letras'], a:1, w:'No es necesariamente binario y la palabra no está en un nodo: es el camino desde la raíz.'},
{q:'¿Por qué cada nodo lleva el atributo end?', o:['Para saber cuántos hijos tiene','Para distinguir un camino que es palabra de uno que solo es prefijo (PA frente a PAZ)','Para ordenar las palabras','Para guardar el último carácter'], a:1, w:'PA existe como camino, pero no es una palabra a menos que su nodo tenga end = True.'},
{q:'¿Qué representa la raíz de un trie?', o:['La primera letra de la primera palabra','Un nodo vacío','La palabra más corta','La palabra más larga'], a:1, w:'La raíz no tiene letra: de ella cuelgan las primeras letras de todas las palabras.'},
{q:'¿Cómo se guardan los hijos de un nodo en la implementación de la clase?', o:['En una lista','En un diccionario letra → nodo','En un set de letras','En una matriz de 26 columnas'], a:1, w:'children = {}: consultar si una letra es hija cuesta O(1).'},
{q:'Buscar una palabra de L letras en un trie con N palabras cuesta:', o:['O(N)','O(L)','O(N · L)','O(log N)'], a:1, w:'Se baja una letra por paso. No depende de cuántas palabras haya.'},
{q:'Palabras insertadas: PAZ, PERA, PAN, PERO, PEZ, PESO, PANA. ¿Qué devuelve search("PE")?', o:['True','False','Un error','La lista de palabras con PE'], a:1, w:'PE existe como camino pero su nodo tiene end = False.'},
{q:'Mismo trie. ¿Qué devuelve search("PANA")?', o:['True','False','Un error','None'], a:0, w:'El camino P-A-N-A existe y el nodo de la última A es terminal.'},
{q:'Insertar una palabra que ya es prefijo de otra (PA cuando existe PAZ) hace:', o:['Crear dos nodos','Solo cambiar end a True en el nodo de la A','Reemplazar PAZ','Nada'], a:1, w:'No hace falta nodos nuevos: el camino ya existe. Solo se marca como palabra.'},
{q:'La inserción de una palabra de L letras en un trie cuesta:', o:['O(1)','O(L) (amortizado)','O(N)','O(N · L)'], a:1, w:'Se recorre una letra a la vez, creando los nodos que falten.'},
{q:'Palabras: PAZ, PERA, PAN, PERO, PEZ, PESO, PANA. Se borra PAS. ¿Qué pasa?', o:['Se borra el nodo S','El árbol no se modifica','Se borra PAZ','Error'], a:1, w:'Caso 1: X no está en el árbol.'},
{q:'Mismas palabras. Se borra PAN. ¿Qué se modifica?', o:['Se borran los nodos P, A y N','Solo el end del nodo N pasa a False (PANA lo usa)','Se borra PANA','Nada'], a:1, w:'Caso 2: el nodo terminal tiene hijos, así que es prefijo de otra palabra.'},
{q:'Mismas palabras. Se borra PEZ. ¿Cuántos nodos se eliminan?', o:['1: solo la Z','2: la Z y la E','3: Z, E y P','Ninguno'], a:0, w:'Se quita la Z y se detiene en E porque la E tiene más hijos (R y S).'},
{q:'Mismas palabras. Se borra PERA. ¿Qué nodos se eliminan?', o:['Solo la A final','La A y la R','R, A y E','Ninguno'], a:0, w:'Se quita la A final y se para en la R, que sigue teniendo a O (PERO).'},
{q:'Listar las E palabras que comparten un prefijo X de L letras cuesta:', o:['O(L)','O(L + E)','O(N)','O(L · E)'], a:1, w:'L para llegar al nodo de X y luego un DFS que visita las E palabras.'},
{q:'Palabras: PAZ, PERA, PAN, PERO, PEZ, PESO, PANA. ¿Cuántas palabras tienen el prefijo PE?', o:['3','4','5','2'], a:1, w:'PERA, PERO, PESO y PEZ.'},
{q:'Trie con contador cant. Se insertan PAR, PAN, PEZ, PAR. ¿Cuánto vale cant en el nodo final de PAR?', o:['1','2','3','0'], a:1, w:'PAR se insertó dos veces.'},
{q:'a = Trie(); se insertan "sol", "sol", "sal". ¿Cuánto vale a.count con el insert de la clase?', o:['3','2','1','0'], a:1, w:'La segunda inserción de "sol" no cambia nada: solo cuenta si end era False.'},
{q:'Se insertan maria, mar, marca, marte y se borra maria. ¿Qué imprime a.traverse()?', o:["['mar', 'marca', 'marte']","['marca', 'marte']","['mar', 'maria', 'marca', 'marte']","[]"], a:0, w:'maria era una hoja (caso 3): se quitan la i y la a. mar sigue siendo palabra.'},
{q:'El trie solo contiene "mar". ¿Qué devuelve startsWithPrefix("mar")?', o:['True','False','Un error','"mar"'], a:1, w:'Solo es True si el prefijo tiene hijos: aquí el nodo final no tiene ninguno.'},
{q:'Según el resumen del curso, ¿cuál estructura garantiza buscar en O(log N) aun en el peor caso?', o:['Árbol binario de búsqueda','Árbol AVL','Montículo binario','Lista enlazada'], a:1, w:'El ABB puede degenerar a O(N); el AVL se balancea.'}
]
}
);

Object.assign(QHINTS2, {
'u12-4': "# bajar una letra por paso: el costo depende de la longitud de la palabra\npalabra = 'peso'\nprint(len(palabra))   # pasos = L",
'u12-5': "# 'pe' es un camino, pero ¿es una palabra completa?\npalabras = {'paz', 'pera', 'pan', 'pero', 'pez', 'peso', 'pana'}\nprint('pe' in palabras)",
'u12-6': "palabras = {'paz', 'pera', 'pan', 'pero', 'pez', 'peso', 'pana'}\nprint('pana' in palabras)",
'u12-14': "palabras = ['paz', 'pera', 'pan', 'pero', 'pez', 'peso', 'pana']\nprint([p for p in palabras if p.startswith('pe')])",
'u12-15': "cant = {}\nfor p in ['par', 'pan', 'pez', 'par']:\n    cant[p] = cant.get(p, 0) + 1\nprint(cant['par'])",
'u12-16': "# insert solo cuenta si la palabra todavía no era palabra\npalabras = set()\ncount = 0\nfor p in ['sol', 'sol', 'sal']:\n    if p not in palabras:\n        palabras.add(p)\n        count += 1\nprint(count)",
'u12-17': "palabras = ['maria', 'mar', 'marca', 'marte']\npalabras.remove('maria')\nprint(palabras)   # mar sigue siendo palabra",
'u12-18': "# el nodo final de 'mar' no tiene hijos\nhijos_de_mar = {}\nprint(len(hijos_de_mar) > 0)"
});

/* ============ Resumen del curso (pestaña propia) ============ */
const CURSO = () => `
<p class="kicker">Todo el curso</p>
<h1>Resumen del curso</h1>
<p class="lead">Una sola tabla con el costo de insertar, buscar y borrar en cada estructura. La comilla (′) marca un valor amortizado.</p>
${TABLA_CURSO()}
<h2>Resumen por corte</h2>
<div class="units">${[1, 2].map(c => `<a class="unit-row" href="#${CUT[c].hash}"><span class="idx">Σ</span><span><b>${c === 1 ? 'Primer' : 'Segundo'} corte</b><small>Unidades ${CUT[c].range}: tablas, trampas de parcial y simulacro</small></span><span></span></a>`).join('')}</div>
`;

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

/* ============ Ayuda para los problemas de código ============
   NEEDS: análisis modelo de cada problema (qué necesita el código).
   CONCEPTS: fichas cortas con código comentado.
   PYHELP: analizador en Python que corre en el juez (se suma a CODE.H).
   explainErr: traduce errores de Python al español. */

const NEED_FIELDS = [
  ['in', 'Entrada', '¿Qué recibe el código y de qué tamaño puede ser?'],
  ['out', 'Salida', '¿Qué debe imprimir o devolver, y en qué formato?'],
  ['meta', 'Meta', '¿Qué tan rápido debe ser? ¿Qué complejidad descarta el tamaño máximo?'],
  ['edge', 'Casos especiales', '¿Qué entradas raras pueden romperlo? (vacío, uno solo, repetidos, empates…)'],
  ['plan', 'Plan', 'Los pasos en palabras, sin código. ¿Qué estructura de datos usarás?'],
];

/* tgt: complejidad total esperada [grado de N, factores log]; cases: el ciclo externo recorre casos independientes */
const NEEDS = {
  c1: {tgt: [0, 1], con: ['binaria'],
    in: 'Una tupla A con N enteros diferentes (hasta 10⁶) y N. A está ordenado ascendentemente pero rotado en un pivote. La función recibe A ya construido: no lee nada.',
    out: 'Imprimir el máximo de A (una línea).',
    meta: 'O(log N). Como A ya existe, no hay que leer N valores; recorrerlo todo (O(N)) no aprovecha que está ordenado por tramos.',
    edge: 'Sin rotación (A ya ordenado: el máximo es el último). N = 1. N = 2. Pivote en la última posición. Números negativos.',
    plan: '1. Si A[0] ≤ A[N−1] no hay rotación: imprimir A[N−1]. 2. Si no, búsqueda binaria del mínimo comparando A[medio] con A[hi]. 3. El máximo está justo antes del mínimo.'},
  c2: {tgt: [1, 0], cases: true, con: ['dos_punteros', 'lectura'],
    in: 'C casos (hasta 100). Cada caso es una línea con hasta 5000 letras separadas por espacio.',
    out: 'Por cada caso, SI o NO.',
    meta: 'O(L) por caso: un solo recorrido. Probar todas las combinaciones de 4 posiciones es O(L⁴).',
    edge: 'Línea con menos de 4 letras. Letras en desorden (L A N U al derecho es LANU, que sí cuenta). Letras repetidas. UNAL solo al revés.',
    plan: '1. Llevar un índice i sobre la palabra "UNAL". 2. Recorrer las letras: si la letra es palabra[i], avanzar i. 3. Si i llega a 4, está. 4. Repetir con "LANU" para el caso al revés.'},
  c3: {tgt: [1, 0], cases: true, con: ['extremos'],
    in: 'C casos. Cada caso: una línea con entre 4 y 50.000 enteros diferentes.',
    out: 'Por cada caso, segundo mayor − segundo menor.',
    meta: 'O(N) por caso con un recorrido. Ordenar (O(N log N)) también es aceptado.',
    edge: 'Exactamente 4 números. Todos negativos. Los números llegan en orden creciente o decreciente.',
    plan: '1. Cuatro variables: menor, segundo menor, mayor, segundo mayor. 2. Recorrer: si x < menor, el menor pasa a segundo y x es el nuevo menor; si no, pero x < segundo menor, actualizar solo el segundo. 3. Lo mismo para los mayores. 4. Imprimir la diferencia.'},
  c4: {tgt: [1, 0], cases: true, con: ['extremos'],
    in: 'C casos (hasta 1000). Cada caso: una línea con X (N enteros) y otra con Y (M enteros). N, M ≤ 10⁶; valores entre 1 y 10⁹.',
    out: 'Por cada caso, el máximo de |Xᵢ − Yⱼ|.',
    meta: 'O(N + M). Comparar todos los pares es O(N·M) = 10¹² operaciones.',
    edge: 'N = 1 o M = 1. Todos los valores iguales (respuesta 0). X completamente mayor que Y o al revés.',
    plan: '1. La mayor diferencia usa un extremo de cada secuencia. 2. Calcular max y min de X y de Y. 3. Imprimir el mayor entre max(X) − min(Y) y max(Y) − min(X).'},
  c5: {tgt: [1, 0], con: ['acumulado'],
    in: 'Una línea con N enteros positivos (hasta 10⁶).',
    out: 'El índice k (desde 0) donde la suma hasta k incluido es igual a la suma de la derecha, o −1.',
    meta: 'O(N). Sumar los dos lados para cada k es O(N²).',
    edge: 'N = 1 (la derecha suma 0: nunca hay equilibrio con positivos). Dos elementos iguales (k = 0). No existe k.',
    plan: '1. Calcular el total una vez. 2. Recorrer acumulando la suma izquierda. 3. La derecha es total − izquierda; si son iguales, ese es k. 4. Si nunca pasa, −1.'},
  c6: {tgt: [1, 0], con: ['estado', 'lectura'],
    in: 'Hasta 10⁶ operaciones, una por línea: "I x" (x positivo, puede tener decimales) o "R". Termina con "E".',
    out: 'Por cada R, el mayor patrimonio ingresado hasta ese momento.',
    meta: 'O(1) por operación. Calcular max() de toda la lista en cada R es O(N) por consulta: O(N²) en total.',
    edge: 'Valores con decimales (128.5). Empates. Varias R seguidas. El formato de salida debe ser como se ingresó.',
    plan: '1. Nadie sale de la lista, así que basta guardar el máximo. 2. En cada I, comparar con el máximo actual. 3. En cada R, imprimirlo. 4. Parar en E.'},
  c7: {tgt: [1, 1], con: ['bisect', 'lectura'],
    in: 'N y Q (hasta 10⁷). Una línea con N estaturas. Luego Q líneas con un valor X cada una.',
    out: 'Q líneas: cuántas personas miden por lo menos X.',
    meta: 'O((N + Q) log N): ordenar una vez y buscar con binaria. Contar con un for por consulta es O(N·Q).',
    edge: 'X menor que todos (respuesta N). X mayor que todos (respuesta 0). Estaturas repetidas iguales a X (sí cuentan).',
    plan: '1. Leer todo de una vez. 2. Ordenar las estaturas. 3. Por consulta, bisect_left(A, X) da cuántas miden menos de X. 4. Respuesta: N menos eso.'},
  d1: {tgt: [1, 1], con: ['dos_punteros'],
    in: 'N y K (N hasta 10⁶). Una línea con N enteros diferentes.',
    out: 'Cuántos pares i < j cumplen A[i] + A[j] = K.',
    meta: 'O(N log N): ordenar y dos punteros. Probar todos los pares es O(N²).',
    edge: 'N = 1 (0 pares). K = 2x con x en el arreglo (no se puede usar el mismo elemento dos veces). Negativos.',
    plan: '1. Ordenar. 2. i al inicio, j al final. 3. Si A[i] + A[j] < K avanzar i; si es mayor retroceder j; si es igual contar y mover ambos. 4. Parar cuando se crucen.'},
  d2: {tgt: [1, 0], con: ['monotona', 'deque'],
    in: 'N y k (1 ≤ k ≤ N ≤ 10⁶). Una línea con N enteros.',
    out: 'Una línea con los N − k + 1 máximos de cada ventana.',
    meta: 'O(N). max() de cada ventana es O(N·k), cuadrático si k ≈ N/2.',
    edge: 'k = 1 (cada elemento). k = N (un solo máximo). Valores repetidos.',
    plan: '1. Bicola con índices cuyos valores van decreciendo. 2. Al llegar A[i], sacar por detrás los de valor ≤ A[i] y meter i. 3. Si el del frente ya salió de la ventana, sacarlo. 4. Desde i ≥ k − 1, el frente es el máximo.'},
  d3: {tgt: [1, 0], con: ['monotona', 'pila'],
    in: 'Una línea con N enteros (hasta 10⁶).',
    out: 'Una línea con N valores: el primer mayor estricto a la derecha de cada uno, o −1.',
    meta: 'O(N). Buscar a la derecha desde cada posición es O(N²) cuando la secuencia es decreciente.',
    edge: 'N = 1. Todos iguales (todos −1: debe ser estrictamente mayor). Secuencia decreciente.',
    plan: '1. Respuestas iniciadas en −1. 2. Pila de índices sin respuesta. 3. Al llegar A[i], mientras la cima tenga valor menor, su respuesta es A[i]: sacarla. 4. Apilar i.'},
  d4: {tgt: [1, 1], con: ['heap', 'lectura'],
    in: 'Hasta 10⁶ operaciones: "A x" agrega x, "M" pide la mediana. Termina con "F".',
    out: 'Por cada M, la mediana (si hay cantidad par, la menor de las dos centrales).',
    meta: 'O(log N) por operación: O(N log N) en total. Ordenar en cada M es O(N log N) por consulta.',
    edge: 'Un solo número. Cantidad par. Números repetidos. Negativos.',
    plan: '1. Dos montículos: los menores (de máximos, con negativos) y los mayores (de mínimos). 2. Meter cada x en el que corresponde. 3. Rebalancear para que los menores tengan igual o uno más. 4. La mediana es la cima de los menores.'},
  d5: {tgt: [1, 0], cases: true, con: ['pila'],
    in: 'C casos. Cada caso: una cadena sin espacios de hasta 10⁶ caracteres con ( ) [ ] { }.',
    out: 'Por cada caso, SI o NO.',
    meta: 'O(L) por caso. Borrar pares con replace hasta que no queden es O(L²).',
    edge: 'Empieza cerrando ")(" . Queda abierto al final "((". Cierre con pareja incorrecta "([)]". Cadena de un solo carácter.',
    plan: '1. Pila vacía. 2. Si abre, apilar. 3. Si cierra: la pila no puede estar vacía y la cima debe ser su pareja; sacarla. 4. Al final, balanceada solo si la pila quedó vacía.'},
  d6: {tgt: [1, 1], con: ['bisect', 'binaria', 'lectura'],
    in: 'N y Q (hasta 10⁶). Un arreglo ordenado (con repetidos). Q líneas con un x cada una.',
    out: 'Q líneas: el primer índice donde aparece x, o −1.',
    meta: 'O(N + Q log N): leer y buscar con binaria. A.index(x) o un for por consulta es O(N·Q).',
    edge: 'x menor que todos o mayor que todos. Todos iguales (respuesta 0). x que no está pero cae en medio.',
    plan: '1. Leer todo. 2. Por consulta, k = bisect_left(A, x). 3. Si k < N y A[k] == x, imprimir k; si no, −1.'},
  d7: {tgt: [1, 1], con: ['heap'],
    in: 'N (hasta 10⁶). Una línea con los N largos.',
    out: 'El costo mínimo de unir todas (0 si N = 1).',
    meta: 'O(N log N). Ordenar o buscar los dos menores en cada paso es O(N²).',
    edge: 'N = 1. N = 2. Muchos largos iguales.',
    plan: '1. Siempre unir las dos más cortas. 2. heapify de los largos. 3. Mientras haya más de una: sacar dos, sumar su costo, meter la suma. 4. Imprimir el total.'},
  d8: {tgt: [1, 0], con: ['pila', 'estado'],
    in: 'Hasta 10⁶ operaciones: "P x" apila, "S" desapila, "M" pide el mínimo. Termina con "F".',
    out: 'Por cada M, el menor valor de la pila.',
    meta: 'O(1) por operación. min(pila) en cada M es O(N) por consulta.',
    edge: 'Desapilar el mínimo (el siguiente mínimo debe aparecer). Valores repetidos. Una sola operación.',
    plan: '1. Junto a cada elemento guardar el mínimo hasta ese punto. 2. P: apilar min(x, mínimo anterior). 3. S: desapilar. 4. M: imprimir la cima.'},
  r02: {tgt: [1, 0], con: ['estado'],
    in: 'N (hasta 10⁶). Una línea con N ventas positivas, en una tupla.',
    out: 'Tres líneas: total; venta máxima y primer día (desde 1) en que ocurrió; cuántos días vendieron más que el promedio.',
    meta: 'O(N): un par de recorridos. Llamar sum() dentro del ciclo lo vuelve O(N²).',
    edge: 'N = 1. Todas las ventas iguales (nadie supera el promedio). El máximo se repite (primer día). Promedio con decimales.',
    plan: '1. Recorrer sumando el total y guardando el máximo con su primer día (solo actualizar si es estrictamente mayor). 2. Recorrer de nuevo contando x·N > total (evita decimales). 3. Imprimir las tres líneas.'},
  r03: {tgt: [1, 0], con: ['pila', 'estado', 'lectura'],
    in: 'Hasta 10⁶ operaciones: "V x", "D", "T", "P". Termina con "F".',
    out: 'Una línea por cada T (total) y cada P (promedio redondeado hacia abajo).',
    meta: 'O(1) amortizado por operación. sum() en cada T es O(N) por consulta.',
    edge: 'Deshacer varias veces seguidas. Promedio que no es exacto (// redondea hacia abajo). Pedir T con 0 ventas (total 0).',
    plan: '1. Pila de ventas (lista con append/pop). 2. Variable total: sumar en V, restar lo que sale en D. 3. T imprime total; P imprime total // cantidad.'},
  r04: {tgt: [1, 1], con: ['bisect', 'lectura'],
    in: 'N y Q (hasta 10⁶). Una línea con N ventas en desorden. Q líneas con a y b.',
    out: 'Q líneas: cuántas ventas están entre a y b, incluidos.',
    meta: 'O((N + Q) log N). Recorrer todas las ventas por pregunta es O(N·Q).',
    edge: 'a = b. Rango sin ventas. Ventas repetidas iguales a a o a b (sí cuentan).',
    plan: '1. Ordenar las ventas una vez. 2. Por pregunta: bisect_right(V, b) − bisect_left(V, a). 3. Leer todo de una vez para no gastar tiempo en input().'},
  r05: {tgt: [1, 0], con: ['deque', 'pila', 'lectura'],
    in: 'Hasta 10⁶ operaciones: "L nombre", "A", "R". Termina con "F".',
    out: 'Por cada A, el nombre del atendido.',
    meta: 'O(1) por operación. pop(0) o insert(0, x) en una lista cuestan O(N).',
    edge: 'Varios R seguidos (vuelven en orden inverso). Atender justo después de un R (sale el que volvió).',
    plan: '1. Fila: deque (append al final, popleft para atender, appendleft para devolver). 2. Atendidos: pila (append al atender, pop en R). 3. En A imprimir el nombre.'},
  r06: {tgt: [1, 1], con: ['heap', 'lectura'],
    in: 'Hasta 10⁶ operaciones: "L nombre p" y "A". Termina con "F".',
    out: 'Por cada A, el nombre del cliente con mayor prioridad (empate: el que llegó antes).',
    meta: 'O(log N) por operación. Buscar el de mayor prioridad recorriendo la fila es O(N) por atención.',
    edge: 'Empates de prioridad. Prioridades negativas. Atender todo hasta vaciar.',
    plan: '1. Montículo de tuplas (−p, orden de llegada, nombre). 2. L: heappush y aumentar el contador de llegada. 3. A: heappop e imprimir el nombre.'},
};

const CONCEPTS = {
  binaria: {t: 'Búsqueda binaria a mano', c: `lo, hi = 0, N - 1
while lo < hi:              # cada vuelta descarta la mitad → O(log N)
    m = (lo + hi) // 2
    if condicion(A[m]):     # ¿la respuesta está en m o a su izquierda?
        hi = m              # sí: quedarse con [lo, m]
    else:
        lo = m + 1          # no: quedarse con [m + 1, hi]
# al salir lo == hi: es la primera posición que cumple la condición`},
  bisect: {t: 'bisect: contar y ubicar en una lista ordenada', c: `from bisect import bisect_left, bisect_right
A = [2, 4, 4, 4, 7, 9]          # debe estar ORDENADA
bisect_left(A, 4)    # 1 → primer índice con valor >= 4
bisect_right(A, 4)   # 4 → primer índice con valor > 4
# cuántos son < x:        bisect_left(A, x)
# cuántos son >= x:       len(A) - bisect_left(A, x)
# cuántos en [a, b]:      bisect_right(A, b) - bisect_left(A, a)
# cada llamada es O(log N); ordenar una vez es O(N log N)`},
  dos_punteros: {t: 'Dos punteros', c: `A.sort()
i, j = 0, len(A) - 1
while i < j:                 # i solo avanza, j solo retrocede
    s = A[i] + A[j]
    if s < K:
        i += 1               # necesito más: subo el menor
    elif s > K:
        j -= 1               # me pasé: bajo el mayor
    else:
        i += 1; j -= 1       # encontrado
# entre los dos recorren el arreglo una vez → O(N)
# Variante en una secuencia: un índice sobre lo que busco
# avanza solo cuando la letra actual coincide`},
  acumulado: {t: 'Suma acumulada', c: `total = sum(A)              # una sola vez, fuera del ciclo: O(N)
izq = 0
for i in range(len(A)):
    izq += A[i]              # suma de A[0..i] sin volver a sumar todo
    der = total - izq        # la derecha sale por resta: O(1)
# sum(A[:i+1]) dentro del ciclo sería O(N) en cada vuelta → O(N²)`},
  extremos: {t: 'Un recorrido guardando extremos', c: `menor = float('inf')
segundo = float('inf')
for x in A:
    if x < menor:
        segundo = menor      # el viejo menor baja a segundo
        menor = x
    elif x < segundo:
        segundo = x
# max(A) y min(A) también son O(N) cada uno:
# usarlos FUERA de un ciclo está bien`},
  estado: {t: 'Guardar el resultado en una variable', c: `total = 0
mayor = None
for op in operaciones:
    if op == 'agregar':
        total += x                       # O(1)
        if mayor is None or x > mayor:   # O(1)
            mayor = x
    else:
        print(total, mayor)              # ya está calculado
# Recalcular sum(lista) o max(lista) en cada consulta es O(N) por consulta`},
  pila: {t: 'Pila (LIFO) con una lista', c: `P = []
P.append(x)     # apilar: O(1) amortizado
P[-1]           # ver la cima: O(1)
P.pop()         # desapilar la cima: O(1)
if P:           # ¿hay elementos? (pop de una pila vacía da IndexError)
    ...
# El último que entra es el primero que sale`},
  deque: {t: 'Cola y bicola con deque', c: `from collections import deque
F = deque()
F.append(x)        # entra por el final: O(1)
F.popleft()        # sale por el frente: O(1)
F.appendleft(x)    # vuelve al frente: O(1)
F[0], F[-1]        # ver frente y final
# Con una lista, pop(0) e insert(0, x) corren todo: O(N)`},
  monotona: {t: 'Pila o bicola monótona', c: `P = []                        # índices con valores decrecientes
for i in range(len(A)):
    while P and A[P[-1]] < A[i]:
        j = P.pop()            # A[i] es la respuesta de j
    P.append(i)
# Parece O(N²) por el while dentro del for, pero cada índice
# entra UNA vez y sale como mucho UNA vez → O(N) en total (amortizado)`},
  heap: {t: 'Montículo con heapq', c: `import heapq
H = []
heapq.heappush(H, x)     # O(log N)
heapq.heappop(H)         # saca el MENOR: O(log N)
H[0]                     # ver el menor sin sacarlo: O(1)
heapq.heapify(L)         # convierte una lista en montículo: O(N)
# Para el MAYOR: guardar -x y negar al sacar
# Para desempatar: tuplas (prioridad, orden_de_llegada, dato)`},
  lectura: {t: 'Leer la entrada', c: `# Una línea con varios números:
A = list(map(int, input().split()))   # "3 1 4" → [3, 1, 4]
# Operaciones hasta un centinela:
while True:
    op = input().split()      # "I 342" → ['I', '342']
    if op[0] == 'E':
        break
# Q consultas, una por línea:
for _ in range(Q):
    x = int(input())
# int(input()) con una línea que tiene varios números da ValueError`},
};

const ERRS = [
  [/IndexError: (list|tuple|string|deque) index out of range/, 'Accediste a una posición que no existe. Si el arreglo tiene N elementos, los índices válidos van de 0 a N − 1. Revisa los límites de tus ciclos (¿range(N + 1)?, ¿i + 1 en la última vuelta?).'],
  [/IndexError: pop from (an )?empty (list|deque)/, 'Sacaste de una pila o cola vacía. Antes de pop() verifica que tenga elementos: if P:'],
  [/IndexError: index out of range/, 'Accediste a una posición que no existe en el montículo o la lista. Revisa que no esté vacío.'],
  [/NameError: name '(\w+)' is not defined/, 'Usas «$1» antes de crearlo, o está mal escrito. Revisa mayúsculas y que lo hayas definido antes de esa línea (o que importaste el módulo).'],
  [/UnboundLocalError: .*'(\w+)'/, 'Dentro de la función usas «$1» antes de asignarle un valor. Dale un valor inicial antes del ciclo.'],
  [/No se encontró la función (\w+)/, 'El juez busca una función llamada «$1». Revisa que la definas con def $1(...) y con ese nombre exacto.'],
  [/TypeError: '(\w+)' object does not support item assignment/, 'Intentas cambiar un elemento de un «$1», que es inmutable. Las tuplas y los textos no se modifican: crea uno nuevo o usa una lista.'],
  [/TypeError: '(\w+)' object is not subscriptable/, 'Usas corchetes [ ] sobre un «$1». Ese valor no es una lista: revisa qué guardaste en esa variable.'],
  [/TypeError: '(\w+)' object is not iterable/, 'Intentas recorrer con for un «$1», que no es una secuencia. ¿Querías range(n)?'],
  [/TypeError: '(\w+)' object is not callable/, 'Llamas como función a un «$1». ¿Usaste un nombre como sum, max o list para una variable?'],
  [/TypeError: can only concatenate str \(not "(\w+)"\) to str/, 'Sumas texto con un «$1». Convierte con str(x) o imprime separado por comas: print(a, b).'],
  [/TypeError: unsupported operand type\(s\) for (.+): '(\w+)' and '(\w+)'/, 'La operación «$1» no se puede entre «$2» y «$3». Casi siempre falta convertir con int() lo que se leyó con input().'],
  [/TypeError: '([<>]=?)' not supported between instances of '(\w+)' and '(\w+)'/, 'No se puede comparar «$2» con «$3». Revisa que conviertas a int() antes de comparar.'],
  [/TypeError: .*missing \d+ required positional argument/, 'Llamas una función con menos argumentos de los que pide.'],
  [/TypeError: .*NoneType/, 'Algo vale None. Pasa cuando una función no tiene return, o cuando guardas el resultado de L.sort() o L.append() (devuelven None).'],
  [/ValueError: invalid literal for int\(\) with base 10: '(.*)'/, 'int() recibió «$1», que no es un solo número. Si la línea trae varios números, sepáralos: list(map(int, input().split())).'],
  [/ValueError: too many values to unpack/, 'Hay más valores de los que tienes variables. Ej.: N, K = ... pero la línea trae 3 números.'],
  [/ValueError: not enough values to unpack/, 'Hay menos valores de los que tienes variables. Revisa qué línea estás leyendo.'],
  [/ValueError: (max|min)\(\) (arg|iterable argument) is (an )?empty/, 'Llamaste $1() sobre una secuencia vacía.'],
  [/ValueError: .* is not in (list|tuple)/, '.index(x) no encontró el valor. Verifica con «if x in L» antes, o usa otra búsqueda.'],
  [/EOFError/, 'Leíste más input() de los que hay. Revisa cuántas líneas lees y la condición para terminar (el centinela).'],
  [/ZeroDivisionError/, 'Dividiste entre cero. Revisa el caso donde la cantidad es 0.'],
  [/KeyError: (.*)/, 'Buscaste la clave $1 en un diccionario que no la tiene. Usa d.get(clave, valor_por_defecto) o revisa con «in».'],
  [/AttributeError: '(\w+)' object has no attribute '(\w+)'/, 'Un «$1» no tiene «.$2». En Python: apilar es append (no push), sacar del frente de una deque es popleft (no shift).'],
  [/RecursionError/, 'La recursión no termina: falta el caso base o no se acerca a él en cada llamada.'],
  [/IndentationError/, 'La sangría no cuadra: revisa que todas las líneas del mismo bloque estén al mismo nivel (4 espacios por nivel).'],
  [/SyntaxError: expected ':'/, 'Falta «:» al final de un if, for, while, def o else.'],
  [/SyntaxError: '\(' was never closed/, 'Hay un paréntesis que abre y nunca cierra.'],
  [/SyntaxError/, 'Python no entiende esa línea. Revisa dos puntos «:», paréntesis y comillas sin cerrar, y que no uses = donde va ==.'],
];
function explainErr(err){
  const ln = (err.match(/line (\d+)/) || [])[1];
  const last = err.replace(/^line \d+: /, '');
  for (const [re, msg] of ERRS){ const m = last.match(re); if (m) return {ln, raw: last, msg: msg.replace(/\$(\d)/g, (_, k) => esc(m[k] || ''))}; }
  return {ln, raw: last, msg: 'Lee el tipo de error y la línea: ahí está la pista de qué falló.'};
}

/* Analizador en Python: estima la complejidad leyendo el código */
const PYHELP = String.raw`
import ast as _ast
_FN = {'sum': 'sum() recorre toda la secuencia: O(N)', 'max': 'max() de una secuencia la recorre toda: O(N)', 'min': 'min() de una secuencia la recorre toda: O(N)', 'sorted': 'sorted() ordena: O(N log N)', 'list': 'list() copia todos los elementos: O(N)', 'tuple': 'tuple() copia todos los elementos: O(N)', 'set': 'set() copia todos los elementos: O(N)'}
_ME = {'sort': '.sort() ordena: O(N log N)', 'index': '.index() busca de izquierda a derecha: O(N)', 'count': '.count() recorre todo: O(N)', 'remove': '.remove() busca y luego corre los elementos: O(N)', 'insert': '.insert() corre los elementos de la derecha: O(N)', 'replace': '.replace() recorre todo el texto: O(L)', 'copy': '.copy() copia todo: O(N)'}
_LOG = {'heappush', 'heappop', 'heapreplace', 'heappushpop', 'bisect_left', 'bisect_right', 'bisect', 'insort'}
def analyze(spec, code):
    try:
        tree = _ast.parse(code)
    except SyntaxError as e:
        return {'syntax': 'line %s: SyntaxError: %s' % (e.lineno, e.msg), 'items': [], 'est': [0, 0], 'notes': []}
    items, notes = [], []
    best = [[1 if spec['mode'] == 'stdin' else 0, 0, 0]]
    sets = set()
    for n in _ast.walk(tree):
        if isinstance(n, _ast.Assign) and isinstance(n.value, (_ast.Set, _ast.Dict, _ast.SetComp, _ast.DictComp)) or isinstance(n, _ast.Assign) and isinstance(n.value, _ast.Call) and isinstance(n.value.func, _ast.Name) and n.value.func.id in ('set', 'dict', 'Counter', 'defaultdict'):
            for t in n.targets:
                if isinstance(t, _ast.Name):
                    sets.add(t.id)
    funcs = {n.name: n for n in _ast.walk(tree) if isinstance(n, _ast.FunctionDef)}
    for f in funcs.values():
        if any(isinstance(c, _ast.Call) and isinstance(c.func, _ast.Name) and c.func.id == f.name for c in _ast.walk(f)):
            notes.append({'line': f.lineno, 'msg': 'La función %s se llama a sí misma (recursión). Revisa que tenga caso base y cuántas llamadas hace.' % f.name})
    def halves(loop):
        for c in _ast.walk(loop):
            if isinstance(c, _ast.BinOp) and isinstance(c.op, (_ast.FloorDiv, _ast.RShift)) and isinstance(c.right, _ast.Constant) and c.right.value == 2:
                return True
            if isinstance(c, _ast.AugAssign) and isinstance(c.op, (_ast.FloorDiv, _ast.RShift)):
                return True
        return False
    def amort(loop):
        names = set()
        if isinstance(loop, _ast.While):
            for c in _ast.walk(loop.test):
                if isinstance(c, _ast.Name):
                    names.add(c.id)
            for c in _ast.walk(loop):
                if isinstance(c, _ast.Call) and isinstance(c.func, _ast.Attribute) and c.func.attr in ('pop', 'popleft') and isinstance(c.func.value, _ast.Name) and c.func.value.id in names:
                    return True
        return False
    def mark(k, l, line, why):
        if [k, l] > best[0][:2]:
            best[0] = [k, l, line]
    def walk(node, k, l, top):
        if isinstance(node, (_ast.For, _ast.While, _ast.AsyncFor)):
            skip = top and spec.get('cases')
            if isinstance(node, _ast.For):
                walk(node.iter, k, l, False)
            small = isinstance(node, _ast.For) and (isinstance(node.iter, (_ast.Tuple, _ast.List, _ast.Constant)) or isinstance(node.iter, _ast.Call) and isinstance(node.iter.func, _ast.Name) and node.iter.func.id == 'range' and all(isinstance(a, _ast.Constant) for a in node.iter.args))
            if skip or small:
                nk, nl = k, l
            elif isinstance(node, _ast.While) and halves(node):
                nk, nl = k, l + 1
                items.append({'line': node.lineno, 'kind': 'log', 'msg': 'Este while parte el rango a la mitad en cada vuelta: O(log N) vueltas.'})
            elif amort(node):
                nk, nl = k, l
                items.append({'line': node.lineno, 'kind': 'ok', 'msg': 'Este while saca elementos con pop(): cada elemento sale una sola vez, así que en total suma O(N) (amortizado), no O(N) por vuelta.'})
            else:
                nk, nl = k + 1, l
                if nk >= 2:
                    items.append({'line': node.lineno, 'kind': 'loop', 'msg': 'Ciclo dentro de otro ciclo (nivel %d): si ambos dependen de N, son O(N^%d) vueltas.' % (nk, nk)})
            mark(nk, nl, node.lineno, '')
            if isinstance(node, _ast.While):
                walk(node.test, nk, nl, False)
            for c in node.body + node.orelse:
                walk(c, nk, nl, False)
            return
        if isinstance(node, (_ast.ListComp, _ast.SetComp, _ast.GeneratorExp, _ast.DictComp)):
            for g in node.generators:
                walk(g.iter, k, l, False)
            nk = k + len(node.generators)
            mark(nk, l, node.lineno, '')
            if nk >= 2 and k >= 1:
                items.append({'line': node.lineno, 'kind': 'loop', 'msg': 'Comprensión de lista dentro de un ciclo: recorre una secuencia en cada vuelta.'})
            for g in node.generators:
                for c in g.ifs:
                    walk(c, nk, l, False)
            for c in ('elt', 'key', 'value'):
                if getattr(node, c, None) is not None:
                    walk(getattr(node, c), nk, l, False)
            return
        if isinstance(node, _ast.FunctionDef):
            for c in node.body:
                walk(c, 0, 0, False)
            return
        if isinstance(node, _ast.Call):
            f = node.func
            if isinstance(f, _ast.Name) and f.id in _FN and not (f.id in ('max', 'min') and len(node.args) > 1) and node.args:
                ck = 1
                if k >= 1:
                    items.append({'line': node.lineno, 'kind': 'cost', 'msg': _FN[f.id] + ', y está dentro de un ciclo: se repite en cada vuelta.'})
                mark(k + ck, l + (1 if f.id == 'sorted' else 0), node.lineno, '')
            elif isinstance(f, _ast.Attribute) and f.attr in _ME:
                if k >= 1:
                    items.append({'line': node.lineno, 'kind': 'cost', 'msg': _ME[f.attr] + ', y está dentro de un ciclo.'})
                mark(k + 1, l + (1 if f.attr == 'sort' else 0), node.lineno, '')
            elif isinstance(f, _ast.Attribute) and f.attr == 'pop' and node.args and not (isinstance(node.args[0], _ast.UnaryOp) and isinstance(node.args[0].op, _ast.USub)):
                items.append({'line': node.lineno, 'kind': 'cost', 'msg': 'pop(i) en una lista corre los elementos de la derecha: O(N). Para sacar del frente usa deque y popleft().'})
                mark(k + 1, l, node.lineno, '')
            elif (isinstance(f, _ast.Name) and f.id in _LOG) or (isinstance(f, _ast.Attribute) and f.attr in _LOG):
                mark(k, l + 1, node.lineno, '')
            elif isinstance(f, _ast.Name) and f.id in funcs and k >= 1 and any(isinstance(c, (_ast.For, _ast.While)) for c in _ast.walk(funcs[f.id])):
                items.append({'line': node.lineno, 'kind': 'cost', 'msg': 'Llamas a %s() dentro de un ciclo y esa función tiene su propio ciclo: los costos se multiplican.' % f.id})
                mark(k + 1, l, node.lineno, '')
        if isinstance(node, _ast.Compare) and k >= 1:
            for op, right in zip(node.ops, node.comparators):
                if isinstance(op, (_ast.In, _ast.NotIn)) and isinstance(right, _ast.Name) and right.id not in sets:
                    items.append({'line': node.lineno, 'kind': 'maybe', 'msg': '«in %s» dentro de un ciclo: si %s es lista o tupla, recorre hasta encontrarlo (O(N)). Con set o dict es O(1).' % (right.id, right.id)})
                    mark(k + 1, l, node.lineno, '')
        if isinstance(node, _ast.Subscript) and isinstance(node.slice, _ast.Slice) and k >= 1:
            items.append({'line': node.lineno, 'kind': 'cost', 'msg': 'Un corte [a:b] dentro de un ciclo copia esos elementos en cada vuelta: O(b − a).'})
            mark(k + 1, l, node.lineno, '')
        for c in _ast.iter_child_nodes(node):
            walk(c, k, l, False)
    for st in tree.body:
        walk(st, 0, 0, True)
    body = [s for s in tree.body if not isinstance(s, (_ast.Import, _ast.ImportFrom))]
    if any(isinstance(n, _ast.Pass) for n in _ast.walk(tree)):
        notes.append({'line': 0, 'msg': 'Todavía hay un «pass»: esa parte está sin escribir.'})
    if spec['mode'] == 'stdin' and not any(isinstance(n, _ast.Call) and isinstance(n.func, _ast.Name) and n.func.id == 'print' for n in _ast.walk(tree)) and 'stdout' not in code:
        notes.append({'line': 0, 'msg': 'Tu código no tiene ningún print(): no va a mostrar respuestas.'})
    if spec['mode'] == 'func' and spec.get('fname') not in funcs:
        notes.append({'line': 0, 'msg': 'No está definida la función %s, que es la que llama el juez.' % spec.get('fname')})
    seen, out = set(), []
    for it in items:
        key = (it['line'], it['msg'])
        if key not in seen:
            seen.add(key); out.append(it)
    out.sort(key=lambda x: x['line'])
    return {'syntax': None, 'items': out, 'est': best[0], 'notes': notes}

def features(spec, code):
    try:
        tree = _ast.parse(code)
    except SyntaxError:
        return {'ok': False}
    calls, attrs, imports, strs = set(), set(), set(), set()
    nfor = nwhile = 0
    brk = halving = twoptr = False
    by = {}
    funcs = {}
    aug = 0
    usesset = tree_ = False
    for n in _ast.walk(tree):
        if isinstance(n, (_ast.Set, _ast.Dict, _ast.SetComp, _ast.DictComp)):
            usesset = True
        elif isinstance(n, _ast.Attribute) and n.attr in ('left', 'right'):
            tree_ = True
        if isinstance(n, _ast.Call):
            if isinstance(n.func, _ast.Name):
                calls.add(n.func.id)
                if n.func.id in ('set', 'dict', 'defaultdict', 'Counter', 'frozenset'):
                    usesset = True
            elif isinstance(n.func, _ast.Attribute):
                attrs.add(n.func.attr)
                if isinstance(n.func.value, _ast.Name):
                    by.setdefault(n.func.value.id, set()).add(n.func.attr)
                    if n.func.value.id in ('heapq', 'bisect', 'sys'):
                        calls.add(n.func.attr)
        elif isinstance(n, _ast.Import):
            for a in n.names:
                imports.add(a.name)
        elif isinstance(n, _ast.ImportFrom):
            imports.add(n.module or '')
        elif isinstance(n, _ast.Constant) and isinstance(n.value, str):
            strs.add(n.value)
        elif isinstance(n, _ast.For):
            nfor += 1
        elif isinstance(n, _ast.While):
            nwhile += 1
            t = n.test
            for c in _ast.walk(t):
                if isinstance(c, _ast.Compare) and isinstance(c.left, _ast.Name) and len(c.comparators) == 1 and isinstance(c.comparators[0], _ast.Name) and isinstance(c.ops[0], (_ast.Lt, _ast.LtE)):
                    twoptr = True
        elif isinstance(n, _ast.Break):
            brk = True
        elif isinstance(n, _ast.BinOp) and isinstance(n.op, (_ast.FloorDiv, _ast.RShift)) and isinstance(n.right, _ast.Constant) and n.right.value == 2:
            halving = True
        elif isinstance(n, _ast.AugAssign):
            aug += 1
        elif isinstance(n, _ast.FunctionDef):
            funcs[n.name] = len(n.args.args)
        elif isinstance(n, _ast.Attribute) and isinstance(n.value, _ast.Name) and n.value.id == 'sys' and n.attr == 'stdin':
            calls.add('sys.stdin')
    stacks = [v for v, m in by.items() if 'append' in m and 'pop' in m]
    lines = [l for l in code.split('\n') if l.strip() and not l.strip().startswith('#')]
    return {'ok': True, 'calls': sorted(calls), 'attrs': sorted(attrs), 'imports': sorted(imports), 'strs': sorted(strs)[:40],
            'nfor': nfor, 'nwhile': nwhile, 'brk': brk, 'halving': halving, 'twoptr': twoptr, 'aug': aug,
            'funcs': funcs, 'usesset': usesset, 'tree': tree_, 'stacks': stacks, 'comments': sum(1 for l in code.split('\n') if '#' in l), 'lines': len(lines)}
`;

/* ---------- Interfaz ---------- */
const fmtO = (k, l) => { const n = k === 0 ? '' : k === 1 ? 'N' : 'N' + '⁰¹²³⁴⁵'[k]; const lg = l ? (l > 1 ? 'log² N' : 'log N') : ''; return 'O(' + ([n, lg].filter(Boolean).join(' ') || '1') + ')'; };
function needsHTML(c){
  const nd = NEEDS[c.id]; if (!nd) return '';
  return `<section class="needs" id="needs">
  <div class="needs-head"><h3>Antes de programar: ¿qué necesita el código? <span class="opt-tag">opcional</span></h3><button type="button" class="needs-tog" id="ntog" aria-expanded="false">Mostrar</button></div>
  <div class="needs-body" id="nbody">
  <p class="needs-sub">Si te sirve, escribe con tus palabras qué piden antes de tocar el código. No es obligatorio y no cuenta para la nota; se guarda solo.</p>
  ${NEED_FIELDS.map(([k, t, q]) => `<div class="nf"><label for="nf-${k}"><b>${t}</b><span>${q}</span></label><textarea id="nf-${k}" data-k="${k}" rows="2" spellcheck="true"></textarea><div class="nmodel" hidden><b>Análisis modelo</b><p>${nd[k]}</p></div></div>`).join('')}
  <div class="needs-foot"><button type="button" id="bModel">Ver el análisis modelo</button></div>
  </div></section>`;
}
function setupNeeds(c, ed){
  const nd = NEEDS[c.id]; if (!nd) return () => ({n: 0, v: {}});
  const key = 'edd-needs-' + c.id, v = store.get(key, {});
  const box = document.getElementById('needs'), bM = document.getElementById('bModel');
  const grow = t => { t.style.height = 'auto'; t.style.height = t.scrollHeight + 2 + 'px'; };
  const count = () => NEED_FIELDS.filter(([k]) => (v[k] || '').trim().length >= 3).length;
  const upd = () => {};
  box.querySelectorAll('textarea').forEach(t => {
    t.value = v[t.dataset.k] || ''; requestAnimationFrame(() => grow(t));
    t.addEventListener('input', () => { v[t.dataset.k] = t.value; store.set(key, v); grow(t); upd(); });
  });
  bM.onclick = () => {
    const open = box.classList.toggle('show-model');
    box.querySelectorAll('.nmodel').forEach(m => m.hidden = !open);
    bM.textContent = open ? 'Ocultar el análisis modelo' : 'Ver el análisis modelo';
  };
  const tog = document.getElementById('ntog'), body = document.getElementById('nbody');
  const setOpen = o => { body.hidden = !o; tog.textContent = o ? 'Ocultar' : 'Mostrar'; tog.setAttribute('aria-expanded', o); store.set('edd-needs-open2', o); };
  tog.onclick = () => setOpen(body.hidden);
  setOpen(store.get('edd-needs-open2', false)); requestAnimationFrame(() => box.querySelectorAll('textarea').forEach(grow));
  upd();
  return () => ({n: count(), v, open: () => setOpen(true)});
}
const STUCK = [
  ['start', 'No sé por dónde empezar'],
  ['error', 'Mi código da error'],
  ['wrong', 'La salida no es la esperada'],
  ['slow', '¿Cumple la meta de complejidad?'],
  ['concept', 'Repasar un concepto'],
];
function conceptCards(keys, openFirst){
  return keys.map((k, i) => `<details class="concept"${openFirst && i === 0 ? ' open' : ''}><summary>${CONCEPTS[k].t}</summary>${code(CONCEPTS[k].c)}</details>`).join('');
}
function lineOf(src, ln){ const L = src.split('\n'); return ln && L[ln - 1] !== undefined ? L[ln - 1] : ''; }
function errBlock(err, src){
  const x = explainErr(err), l = lineOf(src, +x.ln);
  return `<div class="sk-err">${x.ln ? `<p class="sk-ln">Línea ${x.ln}</p>${l.trim() ? code(l.replace(/^\s+/, '')) : ''}` : ''}<pre class="err">${esc(x.raw)}</pre><p><b>Qué significa:</b> ${x.msg}</p></div>`;
}

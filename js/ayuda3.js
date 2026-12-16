/* Ayudas de la unidad 10: análisis modelo (NEEDS) y fichas (CONCEPTS) de los retos nuevos. */
Object.assign(NEEDS, {
  r10: {tgt: [1, 0], con: ['acum_dict', 'diccionario', 'lectura'],
    in: 'N y S, luego N ventas diarias positivas separadas por coma y espacio (N hasta 2·10⁵).',
    out: 'Dos enteros j k (día inicial y final) si hay un rango que suma exactamente S, o no existe.',
    meta: 'O(N). Probar todos los inicios con dos ciclos es O(N²) y con 2·10⁵ días no alcanza.',
    edge: 'Rango que empieza en el día 0. Rango de un solo día. S mayor que la suma de todo (no existe). El rango termina en el último día.',
    plan: '1. Leer N, S y la lista. 2. acumulado = {0: -1} y suma = 0. 3. Por cada k: sumar A[k]; si suma − S está en acumulado, imprimir acumulado[suma − S] + 1 y k, y parar. 4. Si no, guardar acumulado[suma] = k. 5. Si el ciclo termina sin rango, imprimir no existe.'},
  d14: {tgt: [1, 0], con: ['conjunto', 'pareja_s', 'lectura'],
    in: 'N y S, luego N enteros distintos (pueden ser negativos).',
    out: 'Un entero: cuántas parejas suman S.',
    meta: 'O(N). Dos ciclos son O(N²); ordenar y búsqueda binaria son O(N log N).',
    edge: 'Un elemento que es justo S/2 (no se empareja consigo mismo). Un solo elemento. Negativos. Ninguna pareja.',
    plan: '1. Leer N, S y A. 2. B = set(A). 3. Por cada x: si 2·x != S y S − x está en B, sumar 1 a c. 4. Imprimir c // 2 (cada pareja se contó dos veces).'},
  d15: {tgt: [1, 0], con: ['diccionario', 'lectura'],
    in: 'Una línea con un texto en minúsculas (espacios, comas y puntos incluidos).',
    out: 'Una línea «letra cantidad» por cada letra que empata en el máximo, en orden alfabético.',
    meta: 'O(N): una pasada contando con un diccionario.',
    edge: 'Empates (varias letras con el máximo). Texto de una sola letra. Texto con solo espacios y signos no aplica: siempre hay alguna letra.',
    plan: '1. Diccionario frec vacío y mayor = 0. 2. Por cada carácter que no sea espacio, coma o punto: sumar 1 a frec y actualizar mayor. 3. Recorrer sorted(frec) e imprimir las letras cuya cuenta sea mayor.'}
});
Object.assign(CONCEPTS, {
  acum_dict: {t: 'Rango con suma exacta: acumulados en un dict', c: `acumulado = {0: -1}      # el acumulado 0 existe «antes» del índice 0
suma = 0
for k in range(N):
    suma += A[k]
    if suma - S in acumulado:          # búsqueda por clave: O(1)
        print(acumulado[suma - S] + 1, k)   # el rango empieza después de ese acumulado
        break
    acumulado[suma] = k                # guardar después de preguntar`},
  pareja_s: {t: 'Suma S con un conjunto', c: `B = set(A)
c = 0
for x in A:
    if 2 * x != S and S - x in B:   # S - x es la pareja que necesita x
        c += 1
print(c // 2)                        # cada pareja se contó dos veces`}
});

/* Unidad 11 */
Object.assign(NEEDS, {
  r11: {tgt: [1, 0], con: ['grafo_dict', 'bfs_hops', 'lectura'],
    in: 'N y M, luego M líneas con dos sucursales a b (rutas en los dos sentidos). N y M hasta 2·10⁵.',
    out: 'Una línea con N enteros: mínimos traslados desde la sucursal 0 hasta cada una, o -1 si no se alcanza.',
    meta: 'O(N + M): un BFS desde la sucursal 0.',
    edge: 'N = 1 (solo la sucursal 0). M = 0. Sucursales en otro componente (-1). Rutas repetidas o de una sucursal a sí misma.',
    plan: '1. Leer N y M. 2. Lista de vecinos por sucursal; cada ruta va en los dos sentidos. 3. hops = [-1] * N y hops[0] = 0. 4. Cola con el 0; por cada u que sale, los vecinos con hops -1 reciben hops[u] + 1 y entran a la cola. 5. Imprimir hops.'},
  d16: {tgt: [1, 0], con: ['grafo_dict', 'bfs_hops', 'lectura'],
    in: 'N, M y Q; M líneas con una relación y Q líneas con una consulta A B.',
    out: 'Q líneas: si o no.',
    meta: 'O(Q · (N + M)): un BFS por consulta.',
    edge: 'A = B (siempre si). Usuario sin relaciones. Dos usuarios en componentes distintos. Camino de exactamente 6 relaciones y de 7.',
    plan: '1. Leer el grafo (lista de vecinos por usuario, de 0 a N-1). 2. Por cada consulta: hops = {A: 0} y BFS desde A. 3. Imprimir si cuando B esté en hops y hops[B] <= 6; si no, no.'},
  d17: {tgt: [1, 0], con: ['grafo_dict', 'componentes', 'lectura'],
    in: 'N y M, luego M líneas con dos nodos a b.',
    out: 'Un entero: la cantidad de componentes conectados.',
    meta: 'O(N + M): cada nodo y cada arista se procesan una vez en total.',
    edge: 'M = 0 (cada nodo es un componente). Un solo nodo. Un grafo conectado (1). Aristas repetidas.',
    plan: '1. Leer el grafo. 2. visto = [False] * N y c = 0. 3. Por cada nodo sin visitar: c += 1 y recorrerlo completo con una pila marcando visto. 4. Imprimir c.'}
});
Object.assign(CONCEPTS, {
  grafo_dict: {t: 'Guardar un grafo no dirigido', c: `e = [[] for _ in range(N)]     # lista de vecinos; con nombres: e = {}
for _ in range(M):
    a, b = map(int, input().split())
    e[a].append(b)               # la arista va en los dos sentidos
    e[b].append(a)
# con nombres: e.setdefault(a, set()).add(b)`},
  bfs_hops: {t: 'BFS con saltos mínimos', c: `from collections import deque
hops = [-1] * N            # -1 = no alcanzado (no uses 0 por defecto)
hops[a] = 0
q = deque([a])
while q:
    u = q.popleft()
    for v in e[u]:
        if hops[v] == -1:              # hops hace de visitado
            hops[v] = hops[u] + 1      # un salto más que quien lo descubre
            q.append(v)`},
  componentes: {t: 'Contar componentes conectados', c: `visto = [False] * N
c = 0
for a in range(N):
    if not visto[a]:
        c += 1                    # nodo nuevo: componente nuevo
        pila = [a]
        while pila:
            u = pila.pop()
            if not visto[u]:
                visto[u] = True   # se marca al sacar de la pila
                pila.extend(e[u])`}
});

/* Unidad 12 */
Object.assign(NEEDS, {
  r12: {tgt: [1, 0], con: ['trie_cont', 'lectura'],
    in: 'N y Q, luego N productos (minúsculas, hasta 10 letras) y Q prefijos.',
    out: 'Q líneas: cuántos productos distintos empiezan con cada prefijo.',
    meta: 'O(L) por consulta con un árbol de prefijos; revisar los N productos por consulta sería O(N · Q).',
    edge: 'Productos repetidos (cuentan una vez). Prefijo que no existe (0). Prefijo igual a un producto completo. Prefijo más largo que cualquier producto.',
    plan: '1. Árbol de diccionarios; cada nodo guarda un contador. 2. Por cada producto, si es nuevo, sube 1 el contador de cada nodo de su camino. 3. Por cada prefijo, baja letra por letra: si falta una, imprime 0; si no, imprime el contador del último nodo.'},
  d18: {tgt: [1, 0], con: ['trie_dfs', 'lectura'],
    in: 'N, luego N palabras y por último el prefijo X.',
    out: 'Las palabras distintas que empiezan con X, en orden alfabético, una por línea, o ninguna.',
    meta: 'O(N · L) para armar el árbol y O(L + E) para listar.',
    edge: 'X es una palabra completa (también se imprime). X sin palabras (ninguna). Palabras repetidas (se imprimen una vez).',
    plan: '1. Insertar las palabras en un árbol de prefijos con marca de fin. 2. Bajar por las letras de X; si falta una, ninguna. 3. DFS desde ese nodo armando la palabra; al llegar a un fin, guardarla. 4. Ordenar e imprimir.'},
  d19: {tgt: [1, 0], con: ['trie_cont', 'lectura'],
    in: 'N y luego N palabras en minúsculas.',
    out: 'El prefijo común más largo de todas las palabras, o ninguno.',
    meta: 'O(N · L): se arma el árbol y se baja por el tramo sin ramificaciones.',
    edge: 'Una sola palabra (el prefijo es la palabra). Palabras repetidas. Una palabra que es prefijo de otra. Ninguna letra en común.',
    plan: '1. Insertar todas las palabras en un árbol de prefijos con marca de fin. 2. Desde la raíz, mientras el nodo tenga un único hijo y no sea fin de palabra, bajar y agregar esa letra. 3. Si el resultado es vacío, imprimir ninguno.'}
});
Object.assign(CONCEPTS, {
  trie_cont: {t: 'Árbol de prefijos con diccionarios anidados', c: `raiz = {}
for palabra in palabras:
    nodo = raiz
    for c in palabra:
        nodo = nodo.setdefault(c, {})   # baja; crea el nodo si no existe
    nodo['#'] = True                     # marca de fin de palabra
# buscar: bajar con nodo.get(c) y parar si es None`},
  trie_dfs: {t: 'Listar las palabras que cuelgan de un nodo', c: `pila = [(nodo, prefijo)]
res = []
while pila:
    n, cur = pila.pop()
    for k, hijo in n.items():
        if k == '#':
            res.append(cur)          # el camino hasta aquí es una palabra
        else:
            pila.append((hijo, cur + k))`}
});

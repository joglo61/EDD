/* Ayudas del segundo corte: análisis modelo (NEEDS) y fichas (CONCEPTS) de los retos nuevos. */
Object.assign(NEEDS, {
  r07: {tgt: [1, 1], con: ['conjunto', 'lectura'],
    in: 'Hasta 10⁶ operaciones, una por línea (A c, Q c, B c o L), que terminan con F.',
    out: 'Una línea por cada B (SI o NO) y por cada L (los códigos en orden ascendente, o VACIO).',
    meta: 'Cada A, Q y B debe costar O(1) u O(log N). Con una lista cuestan O(N) y el total es O(N²). Como hay pocas L, ordenar en cada una es aceptable.',
    edge: 'L con el catálogo vacío. Agregar un código que ya está. Quitar uno que no está. B de un código que acaba de quitarse.',
    plan: '1. Un conjunto S vacío. 2. Leer operaciones hasta F. 3. A: S.add. Q: S.discard (no falla si no está). B: imprimir SI o NO con in. 4. L: si S tiene algo, imprimir sorted(S); si no, VACIO.'},
  r08: {tgt: [1, 1], con: ['abb_sucesor', 'bisect', 'lectura'],
    in: 'Hasta 10⁶ operaciones: A c, Q c y S c, que terminan con F.',
    out: 'Una línea por cada S: el menor código mayor o igual a c, o -1.',
    meta: 'O(log N) por operación. Un conjunto no responde «el siguiente mayor» sin recorrerlo (O(N)). Un ABB sin equilibrar puede volverse una lista; un AVL no.',
    edge: 'S con el catálogo vacío. c mayor que todos (-1). c igual a un código existente (es él mismo). Agregar uno repetido. Quitar uno que no está.',
    plan: '1. Mantener una lista ordenada L. 2. Con bisect_left(L, c) obtienes la posición i. 3. A: si L[i] no es c, insertar en i. Q: si L[i] es c, quitarlo. S: imprimir L[i] si i < len(L), si no -1.'},
  r09: {tgt: [1, 0], con: ['diccionario', 'lectura'],
    in: 'Hasta 10⁶ operaciones: V c, C c y D, que terminan con F. Los códigos son textos.',
    out: 'Una línea por cada C (cantidad vendida) y por cada D (cantidad de códigos distintos).',
    meta: 'O(1) por operación: es buscar por clave. Una lista con count es O(N) por consulta.',
    edge: 'C de un código nunca vendido (0). D antes de cualquier venta (0). Muchas ventas del mismo código.',
    plan: '1. Un diccionario cuenta vacío. 2. V: cuenta[c] = cuenta.get(c, 0) + 1. 3. C: imprimir cuenta.get(c, 0). 4. D: imprimir len(cuenta).'},
  d9: {tgt: [2, 0], con: ['conjunto', 'tupla_hash', 'lectura'],
    in: 'M y N, luego M matrices de N líneas con N enteros cada una.',
    out: 'Un entero: cuántas matrices distintas hay.',
    meta: 'Leer ya cuesta O(M·N²). Comparar cada matriz contra todas las anteriores con una lista suma O(M²) comparaciones más.',
    edge: 'Una sola matriz. Todas iguales. Matrices que difieren en una sola celda.',
    plan: '1. set vacío. 2. Para cada matriz, leer sus N filas como tuplas. 3. Convertir la matriz en una tupla de filas (una lista no es hasheable). 4. Agregarla al conjunto. 5. Imprimir len del conjunto.'},
  d10: {tgt: [1, 0], con: ['conjunto', 'lectura'],
    in: 'N y M, luego dos líneas con los N y M enteros de A y B.',
    out: 'Cuatro enteros: |A∩B|, |A∪B|, |A−B| y |A Δ B|.',
    meta: 'O(N + M). Un in sobre una lista cuesta O(M) y repetirlo N veces da O(N·M).',
    edge: 'Listas con muchos repetidos (cuentan una sola vez). Conjuntos sin elementos en común. Listas iguales.',
    plan: '1. A = set(...), B = set(...). 2. Imprimir len(A & B), len(A | B), len(A - B), len(A ^ B).'},
  d11: {tgt: [1, 0], con: ['conjunto', 'lectura'],
    in: 'N y una línea con N enteros.',
    out: 'El primer valor que se repite al recorrer de izquierda a derecha, o -1.',
    meta: 'O(N): preguntar «¿ya lo vi?» debe ser O(1).',
    edge: 'Sin repetidos (-1). Todos iguales. El repetido aparece pegado al original.',
    plan: '1. Conjunto vistos vacío. 2. Recorrer los valores: si está en vistos, imprimirlo y parar; si no, agregarlo. 3. Si termina sin parar, imprimir -1.'},
  d12: {tgt: [1, 1], con: ['abb', 'lectura'],
    in: 'N claves distintas en el orden de inserción (hasta 10⁵, al azar en las pruebas grandes).',
    out: 'Las claves en pos-orden en una sola línea.',
    meta: 'Insertar N claves cuesta O(N·h); con h ≈ log N son O(N log N). El recorrido cuesta O(N).',
    edge: 'Una sola clave. Claves en orden creciente o decreciente (el árbol queda como lista). Árbol perfecto.',
    plan: '1. Construir el ABB insertando en orden. 2. Pos-orden: hijo izquierdo, hijo derecho, raíz. 3. Imprimir las claves en ese orden.'},
  d13: {tgt: [1, 0], con: ['hash', 'lectura'],
    in: 'M y N, luego N claves enteras no negativas distintas.',
    out: 'Dos enteros: colisiones y el largo de la lista más larga.',
    meta: 'O(N): cada clave es un módulo y un contador.',
    edge: 'Claves que caen todas en la misma posición. M mayor que todas las claves (sin colisiones).',
    plan: '1. Arreglo de M contadores en 0. 2. Para cada clave, posición = x % M. 3. Si el contador ya es mayor que 0, es colisión. 4. Sumar 1 al contador. 5. Imprimir colisiones y el máximo.'},
});
Object.assign(CONCEPTS, {
  conjunto: {t: 'set: pertenencia y operaciones en O(1)', c: `S = set()
S.add(5)             # agregar, O(1)
S.discard(9)         # quitar sin error si no está, O(1)
5 in S               # ¿está? O(1) (en una lista sería O(N))
A, B = {1, 2, 3}, {3, 4}
A & B                # intersección → {3}
A | B                # unión → {1, 2, 3, 4}
A - B                # diferencia → {1, 2}
A ^ B                # diferencia simétrica → {1, 2, 4}
sorted(S)            # lista ordenada de S, O(N log N)`},
  diccionario: {t: 'dict: contar por clave', c: `cuenta = {}
cuenta[c] = cuenta.get(c, 0) + 1   # suma 1; si no existía, parte de 0
cuenta.get(c, 0)                    # consultar sin error, O(1)
len(cuenta)                         # cuántas claves distintas`},
  tupla_hash: {t: 'Tuplas como clave: una lista no se puede hashear', c: `m = [[1, 0], [0, 2]]
# {m}  → error: las listas no son hasheables
t = tuple(tuple(f) for f in m)   # ((1, 0), (0, 2))
vistas = set()
vistas.add(t)                    # las tuplas sí se pueden`},
  abb: {t: 'ABB con clase Nodo: insertar y recorrer', c: `class Nodo:
    def __init__(self, k):
        self.key = k
        self.left = None
        self.right = None

def insertar(n, k):
    if n is None:
        return Nodo(k)
    if k < n.key:
        n.left = insertar(n.left, k)
    else:
        n.right = insertar(n.right, k)
    return n

def posorden(n, out):
    if n:
        posorden(n.left, out)    # izquierdo
        posorden(n.right, out)   # derecho
        out.append(n.key)        # raíz al final`},
  abb_sucesor: {t: 'Siguiente mayor o igual: sucesor', c: `# en una lista ordenada L
from bisect import bisect_left
i = bisect_left(L, c)            # primera posición con L[i] >= c
sig = L[i] if i < len(L) else -1
# en un ABB: bajar desde la raíz; si c < nodo.key, el nodo es candidato y
# se baja a la izquierda; si no, se baja a la derecha. O(h)`},
  hash: {t: 'Tabla hash con encadenamiento', c: `M = 7
tabla = [[] for _ in range(M)]
pos = x % M                 # función hash
if tabla[pos]:              # ya había algo: colisión
    choques += 1
tabla[pos].append(x)        # se encadena en la lista de esa posición
# buscar x: recorrer solo tabla[x % M], O(1) si las listas son cortas`},
});

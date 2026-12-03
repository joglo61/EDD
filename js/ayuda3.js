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

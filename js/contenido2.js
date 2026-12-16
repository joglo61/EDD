/* ============ Segundo corte: unidades 07 a 10 ============ */
UNITS.forEach(u => { u.corte = 1; });
UNITS.push(
{
id:'u07', num:'07', corte:2, title:'Árboles binarios de búsqueda', short:'Árboles binarios de búsqueda',
lead:'Un ABB inserta, busca y borra en [[O(h)]], con h la altura: [[O(log₂N)]] si está equilibrado y [[O(N)]] si quedó en fila.',
body: () => `
<h2>1. Qué problema resuelve</h2>
<p>El montículo da el menor en [[O(1)]], pero no sabe en qué rama está un valor cualquiera: buscar cuesta [[O(N)]]. Un arreglo ordenado busca en [[O(log₂N)]], pero insertar cuesta [[O(N)]]. Un árbol binario de búsqueda (ABB) usa el <b>orden entre hermanos</b> para descartar media rama en cada paso.</p>

<h2>2. Definición y reglas</h2>
<p>Un árbol binario es como un montículo en esto: cada nodo tiene a lo sumo 2 hijos y todo nodo, menos la <b>raíz</b> (la cima), tiene un único padre.</p>
<ul><li><b>Regla de orden.</b> Todo hijo izquierdo <b>y toda su descendencia</b> es menor que el padre; todo hijo derecho y su descendencia es mayor.</li>
<li><b>No hay repetidos</b> (respecto al atributo de clasificación).</li>
<li>No exige forma: el último nivel no tiene que estar completo.</li></ul>
<p class="note"><b>Trampa clásica:</b> la regla vale para toda la descendencia, no solo para el hijo directo. El árbol con raíz 8, hijos 3 y 10, y el 3 con hijos 1 y <b>9</b>, <b>no</b> es un ABB: el 9 está a la izquierda del 8 pero es mayor.</p>

<h2>3. Implementación con nodos</h2>
<p>No es lineal ni tiene «versión arreglo» (no es semi-completo), así que <b>no existe el concepto de índice</b>. Cada nodo guarda su clave y las referencias a sus dos hijos; el árbol guarda la raíz y el tamaño.</p>
${code(`class Node:
    def __init__(self, key):
        self.key = key
        self.left = None
        self.right = None

class BinarySearchTree:
    def __init__(self):
        self.root = None`)}

<h2>4. Inserción</h2>
<p>Se baja desde la raíz: si la clave es menor se va a la izquierda, si es mayor a la derecha, y el nodo nuevo se cuelga donde falta un hijo. Si ya existe, no se inserta.</p>
${code(`def insert(self, key):
    self.root = self._insertRecursively(self.root, key)

def _insertRecursively(self, root, key):
    if root is None:
        return Node(key)
    if key < root.key:
        root.left = self._insertRecursively(root.left, key)
    elif key > root.key:
        root.right = self._insertRecursively(root.right, key)
    return root`)}
<p>Cada nivel cuesta una cantidad fija de operaciones, así que insertar es [[O(h)]], con h la altura del árbol.</p>
<h3>La altura depende del orden de llegada</h3>
${tbl(['Se insertan en este orden','Queda','Altura (niveles)'],[
['30, 20, 40, 10, 50, 25, 35','Casi completo','3'],
['50, 40, 35, 30, 25, 20, 10','Una sola rama hacia la izquierda: una lista enlazada','7']])}
<p>Con N elementos la altura va de <b>⌊log₂N⌋ + 1</b> (mejor caso) a <b>N</b> (peor caso). Por eso todo es [[O(h)]] y, en el peor caso, [[O(N)]].</p>

<h2>5. Indexación y búsqueda</h2>
<p>Un solo elemento se alcanza en [[O(1)]]: la raíz. A diferencia del montículo, la raíz <b>no</b> es el mínimo, el máximo ni la mediana.</p>
<p>Buscar sí aprovecha el orden: en cada nodo se descarta un lado completo. No se recorre todo el árbol.</p>
${code(`def search(self, key):
    return self._searchRecursively(self.root, key) != None

def _searchRecursively(self, root, key):
    if root is None or root.key == key:
        return root
    if key < root.key:
        return self._searchRecursively(root.left, key)
    return self._searchRecursively(root.right, key)`)}
<p>Costo: [[O(h)]]; en el peor caso (árbol en fila) [[O(N)]].</p>

<h2>6. Borrado</h2>
<p>Hay cuatro casos:</p>
${tbl(['Caso','Qué se hace'],[
['1. El elemento no está','La búsqueda retorna False: no hay nada que borrar'],
['2. Nodo hoja','Se quita la referencia desde su padre'],
['3. Nodo con un solo hijo','Ese hijo pasa a ser hijo del «abuelo»'],
['4. Nodo con dos hijos','Se reemplaza por su <b>sucesor</b>: el menor de su subárbol derecho («menor de los mayores»). Ese sucesor no tiene hijo izquierdo; si tiene hijo derecho, este sube a su lugar']])}
<p>También vale el <b>predecesor</b> (el mayor del subárbol izquierdo, «mayor de los menores») con el mismo costo. En esta guía se usa el sucesor, como en el código de la clase.</p>
${code(`def delete(self, key):
    self.root = self._deleteRecursively(self.root, key)

def _deleteRecursively(self, root, key):
    if root is None:
        return root
    if key < root.key:
        root.left = self._deleteRecursively(root.left, key)
    elif key > root.key:
        root.right = self._deleteRecursively(root.right, key)
    else:
        if root.left is None:
            return root.right
        elif root.right is None:
            return root.left
        root.key = self._minValueNode(root.right).key
        root.right = self._deleteRecursively(root.right, root.key)
    return root

def _minValueNode(self, node):
    current = node
    while current.left is not None:
        current = current.left
    return current`)}
<p>Costo: buscar el nodo + buscar el reemplazo + cambiar un par de referencias = [[O(h)]].</p>
<p><b>Ejemplo:</b> borrar el 30 de un árbol cuya raíz es 30, con hijos 20 y 40, donde el 40 tiene a 35 (que a su vez tiene a 38) y a 50. El sucesor es el menor de la derecha: 35. El 35 ocupa la raíz y el 38 sube a ser hijo izquierdo del 40.</p>

<h2>7. Recorridos</h2>
<p>Recorrer es pasar por todos los nodos. Los tres más comunes difieren en cuándo se visita la raíz:</p>
${tbl(['Recorrido','Orden','Para el árbol 50 (20 (15, 40 (30)), 80 (90))'],[
['Pre-orden','Raíz, izquierdo, derecho','50 20 15 40 30 80 90'],
['En-orden','Izquierdo, raíz, derecho','15 20 30 40 50 80 90'],
['Pos-orden','Izquierdo, derecho, raíz','15 30 40 20 90 80 50']])}
<p>El <b>en-orden de un ABB siempre sale ordenado</b> de menor a mayor. Los tres visitan cada nodo una vez: [[O(N)]].</p>
${code(`def inOrder(self):
    elements = []
    self._inOrderRecursively(self.root, elements)
    return elements

def _inOrderRecursively(self, root, elements):
    if root:
        self._inOrderRecursively(root.left, elements)
        elements.append(root.key)
        self._inOrderRecursively(root.right, elements)`)}

${LAB_BST()}

<h2>8. Tabla resumen</h2>
${tbl(['Estructura','Indexación','Inserción','Modificación','Borrado','Búsqueda'],[
['Árbol binario de búsqueda','Solo la raíz: [[O(1)]]','[[O(h)]]: [[O(N)]] en el peor caso','Borrar + insertar','[[O(h)]]: [[O(N)]] en el peor caso','[[O(h)]]: [[O(N)]] en el peor caso']])}
<p>Todas las eficiencias dependen de la altura. La pregunta que deja la unidad: ¿cómo garantizar que el peor caso sea [[O(log₂N)]] y no [[O(N)]]? La respuesta es la unidad 08.</p>

<h2>9. Ejemplo resuelto</h2>
<p>Se insertan, uno a uno y en ese orden, 10, 23, 8, 37, 5, 26, 9 y 41; luego se borra el 8 y después el 10, con el reemplazo «menor de los mayores».</p>
<ol><li>Queda: 10 (8 (5, 9), 23 (37 (26, 41))).</li>
<li>Borrar 8 (dos hijos): sucesor = 9. Raíz 10 con hijos 9 (con hijo 5) y 23.</li>
<li>Borrar 10 (dos hijos): sucesor = menor del subárbol derecho = 23. El 23 ocupa la raíz y el 37 sube a su lugar.</li>
<li>Resultado: 23 (9 (5), 37 (26, 41)).</li></ol>
<p><b>Prueba de escritorio.</b> Con <code>bst.insert</code> de 10, 5, 15, 3, 7: <code>search(7)</code> imprime True, <code>search(9)</code> False, <code>inOrder()</code> [3, 5, 7, 10, 15]; tras <code>delete(5)</code>, [3, 7, 10, 15].</p>
`,
quiz:[
{q:'Un árbol binario de búsqueda cumple que:', o:['Todo hijo izquierdo y su descendencia es menor que el padre; los derechos, mayores','Todo padre es menor que sus dos hijos','Los niveles están completos de izquierda a derecha','Cada nodo tiene exactamente dos hijos'], a:0, w:'La regla de orden cubre a toda la descendencia. B describe un montículo ascendente; C, la forma de un montículo.'},
{q:'Raíz 8 con hijos 3 y 10; el 3 tiene hijos 1 y 9. ¿Es un ABB?', o:['Sí, cada hijo cumple con su padre','No: el 9 está a la izquierda del 8 pero es mayor','No: el 1 es menor que el 3','Sí, porque tiene 5 nodos'], a:1, w:'La regla aplica a toda la descendencia: todo lo que cuelga a la izquierda del 8 debe ser menor que 8.'},
{q:'Se insertan 30, 20, 40, 10, 50, 25, 35 en ese orden. ¿Cuántos niveles tiene el árbol?', o:['7','4','3','2'], a:2, w:'30 / 20 y 40 / 10, 25, 35 y 50: tres niveles.'},
{q:'Se insertan 50, 40, 35, 30, 25, 20, 10 en ese orden. ¿Cómo queda el árbol?', o:['Equilibrado, de 3 niveles','Una sola rama hacia la izquierda, de 7 niveles','Una sola rama hacia la derecha','Igual que el montículo'], a:1, w:'Cada valor es menor que todos los anteriores: siempre se cuelga a la izquierda. Es una lista enlazada.'},
{q:'¿Cuál es la altura (en niveles) en el peor y en el mejor caso de un ABB con N elementos?', o:['N y ⌊log₂N⌋ + 1','log₂N y N','N y 1','N² y N'], a:0, w:'Peor caso: orden de llegada creciente o decreciente. Mejor caso: árbol casi completo.'},
{q:'Insertar en un ABB cuesta:', o:['O(1)','O(h), con h la altura','O(log₂N) siempre','O(N log N)'], a:1, w:'Se baja un nivel por vuelta. Es O(log₂N) solo si el árbol está equilibrado; en el peor caso es O(N).'},
{q:'En un ABB, ¿qué elemento se obtiene en O(1)?', o:['El menor','El mayor','La mediana','La raíz, que no tiene propiedad estadística'], a:3, w:'A diferencia del montículo, la raíz de un ABB no es el menor, ni el mayor, ni la mediana.'},
{q:'¿Por qué buscar en un ABB es mejor que en un montículo?', o:['Porque hay orden entre hermanos y se descarta un lado en cada paso','Porque el ABB usa un arreglo','Porque el ABB es siempre de altura log₂N','Porque no hay repetidos'], a:0, w:'El montículo no ordena hermanos, así que puede tocar recorrerlo todo. En el ABB se baja por una sola rama.'},
{q:'Se borra un nodo que es una hoja. ¿Qué se hace?', o:['Se reemplaza por su sucesor','Se quita la referencia desde su padre','Se rota el árbol','Se reinserta todo el árbol'], a:1, w:'Caso 2: basta con eliminar la relación con el padre.'},
{q:'Se borra un nodo con dos hijos. Con el método de la clase, ¿por quién se reemplaza?', o:['Por su hijo izquierdo','Por la raíz','Por el menor de su subárbol derecho','Por el mayor de su subárbol derecho'], a:2, w:'El «menor de los mayores»: el nodo más a la izquierda de su subárbol derecho. También valdría el mayor del izquierdo.'},
{q:'Se insertan 10, 23, 8, 37, 5, 26, 9, 41. Luego se borra el 8 y después el 10 (con el menor de los mayores). ¿Quién queda de raíz?', o:['9','23','37','5'], a:1, w:'Al borrar el 8, lo reemplaza el 9. Al borrar el 10, su sucesor es el menor del subárbol derecho: 23.'},
{q:'Árbol con raíz 50; 20 (hijos 15 y 40, y el 40 tiene a 30) y 80 (hijo derecho 90). ¿Cuál es el pre-orden?', o:['15 20 30 40 50 80 90','50 20 15 40 30 80 90','15 30 40 20 90 80 50','50 80 90 20 40 30 15'], a:1, w:'Raíz, izquierdo, derecho: 50, luego todo el subárbol del 20 (20, 15, 40, 30) y por último el del 80.'},
{q:'Mismo árbol de la pregunta anterior. ¿Cuál es el pos-orden?', o:['15 30 40 20 90 80 50','15 20 30 40 50 80 90','50 20 15 40 30 80 90','30 40 15 20 90 80 50'], a:0, w:'Izquierdo, derecho, raíz: la raíz sale al final.'},
{q:'El recorrido en-orden de un ABB entrega los elementos:', o:['En el orden en que se insertaron','De mayor a menor','De menor a mayor','Por niveles'], a:2, w:'Izquierdo, raíz, derecho: siempre sale ordenado ascendentemente.'},
{q:'bst.insert(10), insert(5), insert(15), insert(3), insert(7); luego print(bst.search(9)) y bst.delete(5); print(bst.inOrder()). ¿Qué imprime?', o:['True y [3, 7, 10, 15]','False y [3, 7, 10, 15]','False y [3, 5, 7, 10, 15]','False y [10, 15]'], a:1, w:'El 9 no está. Al borrar el 5 (dos hijos, 3 y 7) lo reemplaza su sucesor, el 7: queda [3, 7, 10, 15].'},
{q:'¿Cuánto cuesta recorrer en-orden un ABB de N elementos?', o:['O(1)','O(log₂N)','O(N)','O(N²)'], a:2, w:'Cada nodo se visita una vez.'}
]
},
{
id:'u08', num:'08', corte:2, title:'Árboles AVL', short:'Árboles AVL',
lead:'Un AVL es un ABB que se re-equilibra con rotaciones: su altura es [[O(log₂N)]] y por eso insertar, borrar y buscar cuestan [[O(log₂N)]].',
body: () => `
<h2>1. Qué problema resuelve</h2>
<p>En un ABB todo cuesta [[O(h)]], pero si los datos llegan en orden la altura se vuelve N. Se necesita un ABB que <b>garantice</b> altura [[O(log₂N)]] sin importar el orden de llegada.</p>

<h2>2. Árbol equilibrado y árbol AVL</h2>
<p>Un árbol binario está <b>equilibrado</b> si, para cada nodo, las alturas de sus dos subárboles difieren en <b>a lo sumo una unidad</b>.</p>
<p>Los AVL (de Adelson-Velskii y Landis, 1962) son la solución más conocida. Cada nodo guarda un atributo extra, su <b>altura</b>: las hojas valen 1 y los demás, 1 + la mayor altura de sus dos hijos.</p>
${code(`class Node(object):
    def __init__(self, key):
        self.key = key
        self.left = None
        self.right = None
        self.height = 1

class AVLTree(object):
    def __init__(self):
        self.size = 0
        self.root = None`)}
<h3>Factor de equilibrio</h3>
<p>Es la diferencia de alturas de los dos subárboles de un nodo. Si vale −1, 0 o 1, el nodo está equilibrado; en cualquier otro caso hay que re-equilibrar.</p>
<p class="note"><b>Ojo con el signo.</b> Las diapositivas de teoría lo definen como altura(der) − altura(izq), pero el código de la práctica usa altura(izq) − altura(der). El criterio es el mismo (|f| ≤ 1), solo cambia hacia qué lado es positivo. En esta guía y en el simulador se usa el del código: <code>f = altura(izq) − altura(der)</code>.</p>
${code(`def _getNodeHeight(self, root):
    if not root:
        return 0
    return root.height

def _getNodeBalance(self, root):
    if not root:
        return 0
    return self._getNodeHeight(root.left) - self._getNodeHeight(root.right)`)}

<h2>3. Re-equilibrado: las 4 rotaciones</h2>
<p>Tras insertar o borrar se revisa <b>de abajo hacia arriba</b> el camino hasta la raíz. En el primer nodo con |f| &gt; 1 se aplica una de cuatro rotaciones. El caso se decide por <b>dónde</b> entró el elemento que desequilibró:</p>
${tbl(['Se insertó en…','Caso','Rotación'],[
['Subárbol izquierdo del hijo izquierdo','Izquierda-izquierda','Simple a la derecha'],
['Subárbol derecho del hijo derecho','Derecha-derecha','Simple a la izquierda'],
['Subárbol derecho del hijo izquierdo','Izquierda-derecha','Doble: izquierda sobre el hijo, luego derecha'],
['Subárbol izquierdo del hijo derecho','Derecha-izquierda','Doble: derecha sobre el hijo, luego izquierda']])}
<h3>Rotación simple a la derecha</h3>
<p>La nueva raíz del subárbol es el hijo izquierdo; la raíz anterior pasa a ser su hijo derecho. Si ese hijo ya tenía hijo derecho, este pasa a ser hijo izquierdo de la raíz anterior. Ejemplo: 10 con hijos 5 y 20, el 5 con hijo izquierdo 3 y el 3 con hijo izquierdo 2. El nodo desequilibrado más bajo es el 5 (f = 2). Se gira a la derecha sobre el 5: el 3 queda arriba con hijos 2 y 5, y el árbol es 10 (3 (2, 5), 20).</p>
<h3>Rotación simple a la izquierda</h3>
<p>Es la imagen en espejo: la nueva raíz es el hijo derecho y la raíz anterior pasa a ser su hijo izquierdo; el hijo izquierdo previo de la nueva raíz pasa a ser hijo derecho de la anterior.</p>
${code(`def _leftRotate(self, z):
    y = z.right
    aux = y.left
    y.left = z
    z.right = aux
    z.height = 1 + max(self._getNodeHeight(z.left), self._getNodeHeight(z.right))
    y.height = 1 + max(self._getNodeHeight(y.left), self._getNodeHeight(y.right))
    return y

def _rightRotate(self, z):
    y = z.left
    aux = y.right
    y.right = z
    z.left = aux
    z.height = 1 + max(self._getNodeHeight(z.left), self._getNodeHeight(z.right))
    y.height = 1 + max(self._getNodeHeight(y.left), self._getNodeHeight(y.right))
    return y`)}
<p>Después de rotar hay que recalcular las alturas de los dos nodos que cambiaron de lugar, primero la de <code>z</code> (que quedó abajo) y luego la de <code>y</code>.</p>
<h3>Rotaciones dobles</h3>
<p><b>Izquierda-derecha:</b> 1) rotación simple a la izquierda sobre el hijo izquierdo; 2) rotación simple a la derecha sobre el nodo desequilibrado. <b>Derecha-izquierda:</b> los mismos dos pasos en espejo. Ejemplo: 9 con hijos 5 y 10, y el 5 con hijos 1 y 7 (el 7 tiene al 8). Primero se gira a la izquierda sobre el 5 (queda 7 con 5 y 8) y luego a la derecha sobre el 9: el 7 queda de raíz.</p>

<h2>4. Inserción y borrado en el código</h2>
<p>Se inserta como en un ABB, se actualiza la altura de cada nodo al regresar de la recursión y se revisa el factor.</p>
${code(`def _insertRecursively(self, root, key):
    if not root:
        new_node = Node(key)
        self.size += 1
        return new_node
    elif key < root.key:
        root.left = self._insertRecursively(root.left, key)
    else:
        root.right = self._insertRecursively(root.right, key)

    root.height = 1 + max(self._getNodeHeight(root.left),
                          self._getNodeHeight(root.right))

    balanceFactor = self._getNodeBalance(root)
    if balanceFactor > 1:
        if key < root.left.key:
            return self._rightRotate(root)
        else:
            root.left = self._leftRotate(root.left)
            return self._rightRotate(root)

    if balanceFactor < -1:
        if key > root.right.key:
            return self._leftRotate(root)
        else:
            root.right = self._rightRotate(root.right)
            return self._leftRotate(root)

    return root`)}
<p>El borrado es el del ABB (con el sucesor) más la misma revisión de alturas y factores. Se decide el caso con el factor del hijo: si el factor del hijo izquierdo es ≥ 0 basta una rotación simple a la derecha; si es negativo, es doble. En el borrado puede hacer falta re-equilibrar más de un nodo en el camino hacia la raíz.</p>
${code(`balanceFactor = self._getNodeBalance(root)
if balanceFactor > 1:
    if self._getNodeBalance(root.left) >= 0:
        return self._rightRotate(root)
    else:
        root.left = self._leftRotate(root.left)
        return self._rightRotate(root)
if balanceFactor < -1:
    if self._getNodeBalance(root.right) <= 0:
        return self._leftRotate(root)
    else:
        root.right = self._rightRotate(root.right)
        return self._leftRotate(root)`)}

${LAB_AVL()}

<h2>5. Análisis de complejidad</h2>
<ul><li>La altura de un AVL es [[O(log₂N)]], así que insertar y borrar son [[O(log₂N)]].</li>
<li>Cada rotación es [[O(1)]]: solo cambia una cantidad fija de referencias.</li>
<li>Las alturas solo cambian en el camino entre el punto de inserción (o borrado) y la raíz, que mide a lo sumo log₂N. Actualizarlas cuesta [[O(log₂N)]].</li></ul>
${tbl(['Estructura','Indexación','Inserción','Modificación','Borrado','Búsqueda'],[
['Árbol AVL','[[O(log₂N)]] para el menor y el mayor','[[O(log₂N)]]','[[O(log₂N)]]','[[O(log₂N)]]','[[O(log₂N)]]']])}
<p><b>Costo de usar el AVL:</b> cada nodo guarda un entero más (la altura) y el código es más largo. A cambio, la altura nunca supera ~1,44·log₂N.</p>

<h2>6. Ejemplo resuelto</h2>
<p>Se insertan 14, 6, 24, 35, 59, 17, 21, 32, 4, 7 (uno a uno, en ese orden) en un AVL.</p>
<ol><li>Al insertar el 59 el nodo 24 queda con f = −2: derecha-derecha → rotación simple a la izquierda. El 35 queda como raíz de ese subárbol, con 24 y 59.</li>
<li>Al insertar el 17 se desequilibra el 14: derecha-izquierda → rotación doble. Primero a la derecha sobre el 35, luego a la izquierda sobre el 14. El 24 queda de raíz.</li>
<li>Los demás (21, 32, 4, 7) entran sin desequilibrar. Resultado: 24 (14 (6 (4, 7), 17 (—, 21)), 35 (32, 59)); altura 4.</li></ol>
<p><b>Prueba de escritorio.</b> Insertar 13, 74, 48, 21, 99, 35, 60, 82, 57; <code>search(35)</code> es True y <code>search(19)</code> False; <code>inOrder()</code> da [13, 21, 35, 48, 57, 60, 74, 82, 99]; tras <code>delete(48)</code> sale [13, 21, 35, 57, 60, 74, 82, 99] y <code>popMin()</code> retorna 13.</p>
`,
quiz:[
{q:'Un árbol binario está equilibrado cuando:', o:['Todos los niveles están completos','Para cada nodo, las alturas de sus dos subárboles difieren en a lo sumo 1','Tiene el mismo número de nodos a cada lado de la raíz','Todas las hojas están en el mismo nivel'], a:1, w:'Es una condición sobre cada nodo, no solo sobre la raíz.'},
{q:'En un AVL, ¿cuál es la altura de una hoja y de los demás nodos?', o:['0, y 1 más la mayor altura de sus hijos','1, y 1 más la mayor altura de sus hijos','1, y la suma de las alturas de sus hijos','0, y la menor altura de sus hijos'], a:1, w:'Convención de la clase: las hojas valen 1 (un árbol vacío vale 0).'},
{q:'Un nodo tiene el subárbol izquierdo de altura 3 y el derecho de altura 1. Con f = altura(izq) − altura(der):', o:['f = 2: hay que re-equilibrar','f = −2: hay que re-equilibrar','f = 2: está equilibrado','f = 1: está equilibrado'], a:0, w:'|f| = 2 > 1. El nodo está desequilibrado hacia la izquierda.'},
{q:'La inserción que desequilibró entró en el subárbol izquierdo del hijo izquierdo. ¿Qué rotación se aplica?', o:['Simple a la izquierda','Simple a la derecha','Doble izquierda-derecha','Doble derecha-izquierda'], a:1, w:'Izquierda-izquierda: una rotación simple a la derecha sube al hijo izquierdo.'},
{q:'La inserción que desequilibró entró en el subárbol derecho del hijo izquierdo. ¿Qué se hace?', o:['Rotación simple a la derecha','Rotación simple a la izquierda','Rotación doble: izquierda sobre el hijo y luego derecha','Rotación doble: derecha sobre el hijo y luego izquierda'], a:2, w:'Izquierda-derecha: primero se arregla el hijo con una rotación a la izquierda, luego se rota a la derecha el nodo desequilibrado.'},
{q:'Se insertan 10, 20, 30 en un AVL vacío. ¿Quién queda de raíz?', o:['10','20','30','Depende del código'], a:1, w:'Al insertar el 30, el 10 queda con f = −2 (derecha-derecha): rotación simple a la izquierda. El 20 sube.'},
{q:'Se insertan 30, 10, 20 en un AVL vacío. ¿Quién queda de raíz?', o:['10','20','30','Ninguno: se necesita un cuarto elemento'], a:1, w:'El 20 queda a la derecha del 10, que está a la izquierda del 30: caso izquierda-derecha (doble). El 20 sube a la raíz.'},
{q:'¿Cuánto cuesta una rotación simple?', o:['O(1)','O(log₂N)','O(N)','O(h²)'], a:0, w:'Cambia una cantidad fija de referencias.'},
{q:'¿Por qué insertar en un AVL cuesta O(log₂N) y no más?', o:['Porque siempre se hace una sola rotación','Porque el camino a la raíz mide a lo sumo log₂N y actualizar alturas y rotar cuesta O(1) por nivel','Porque no hay elementos repetidos','Porque el AVL usa un arreglo'], a:1, w:'La altura es O(log₂N); solo se tocan los nodos del camino desde la inserción hasta la raíz.'},
{q:'Se insertan 1, 2, 3, 4, 5, 6, 7 (en ese orden) en un AVL. ¿Qué altura tiene el árbol (en niveles)?', o:['7','4','3','2'], a:2, w:'El AVL queda completo: raíz 4, hijos 2 y 6, hojas 1, 3, 5, 7. Un ABB sin equilibrar habría quedado de altura 7.'},
{q:'¿Cuál es la complejidad de buscar en un AVL de N elementos?', o:['O(1)','O(log₂N)','O(N)','O(N log N)'], a:1, w:'Es una búsqueda en un ABB de altura O(log₂N), también en el peor caso.'},
{q:'¿Qué atributo adicional guarda cada nodo de un AVL?', o:['Su padre','La cantidad de hijos','Su altura','Su factor de color'], a:2, w:'Con la altura de cada hijo se calcula el factor de equilibrio en O(1).'},
{q:'Se insertan 14, 6, 24, 35, 59. ¿Qué pasa al insertar el 59?', o:['No se desequilibra nada','El 24 queda con f = −2: rotación simple a la izquierda','El 14 queda con f = 2: rotación doble','Hay que rotar la raíz a la derecha'], a:1, w:'35 es hijo derecho de 24 y 59 hijo derecho de 35: derecha-derecha en el 24.'},
{q:'En el borrado, ¿puede hacer falta re-equilibrar más de un nodo?', o:['No, nunca','Sí: al subir hacia la raíz pueden aparecer varios desequilibrios','Solo si se borra la raíz','Solo si hay repetidos'], a:1, w:'Al insertar basta una rotación (simple o doble); al borrar, la altura puede seguir bajando y desequilibrar nodos más arriba.'},
{q:'Según el código, ¿en qué orden se actualizan las alturas dentro de una rotación?', o:['Primero y (la nueva raíz), luego z','Primero z (el que baja), luego y (el que sube)','Solo se actualiza z','No hace falta actualizar'], a:1, w:'La altura de y depende de la de z, así que z se recalcula primero.'}
]
},
{
id:'u09', num:'09', corte:2, title:'Hashing y conjuntos', short:'Hashing y conjuntos',
lead:'Una tabla hash guarda y busca por clave en [[O(1)]] esperado. Un conjunto de Python es una tabla hash: sin repetidos, con búsqueda, inserción y borrado en [[O(1)]].',
body: () => `
<h2>1. Qué problema resuelve</h2>
<p>Hay que guardar elementos con una clave única k y saber <b>rápido</b> si uno está o no. Sea S el conjunto de claves guardadas y U el universo de claves posibles (|S| ≪ |U|). Por ejemplo, teléfonos con indicativo de país: S entre 10.000 y 100.000, pero U es 10¹³. No se puede tener una casilla por cada clave posible.</p>
${tbl(['Direccionamiento directo','Hashing'],[
['Un arreglo de tamaño |U|: A[k]','Un arreglo A de tamaño M, con M proporcional a |S| (por ejemplo M = 2·|S|)'],
['Ocupa memoria para todas las claves posibles','Una función h convierte la clave en una posición entre 0 y M − 1'],
['Imposible si U es enorme','El elemento de clave k se guarda en A[h(k)]']])}

<h2>2. La función hash</h2>
<p>Una buena función hash:</p>
<ol><li>Reparte los elementos de forma <b>homogénea</b> entre las posiciones.</li>
<li>Es <b>determinística</b>: la misma clave da siempre la misma posición (si no, no se podría buscar ni borrar).</li>
<li>Es <b>fácil de evaluar</b>: no agrega complejidad.</li></ol>
<p>Una opción muy usada para claves enteras: <code>h(x) = x % M</code>.</p>
<h3>Las colisiones son inevitables</h3>
<p>Dos claves distintas x ≠ y chocan si x % M = y % M, es decir, si (x − y) % M = 0. Si M es <b>primo</b> no hay patrones aritméticos que lo favorezcan, y la probabilidad de ese choque para dos claves es 1/M. Parece poco, pero crece rápido con la cantidad de parejas.</p>
<p><b>Paradoja del cumpleaños.</b> Con 365 posiciones (días), ¿cuántas personas hacen falta para que haya más del 50 % de probabilidad de que dos compartan posición? Son muy pocas: con N personas hay N(N − 1)/2 parejas y cada una choca con probabilidad 1/365. La cuenta de la clase da N ≈ 20; la fórmula exacta da 23. Conclusión: <b>hay que manejar las colisiones</b>.</p>

${LAB_BDAY()}

<h2>3. Encadenamiento</h2>
<p>Se guarda, en cada posición, no un elemento sino una <b>lista enlazada</b>. Insertar, buscar y borrar la clave k se hacen en la lista de A[h(k)].</p>
<p><b>Ejemplo:</b> M = 7 y se insertan 8, 14, 19, 3, 10, 9, 12, 1, 6, 15, en ese orden.</p>
${tbl(['Posición','Lista'],[['0','14'],['1','8 → 1 → 15'],['2','9'],['3','3 → 10'],['4','∅'],['5','19 → 12'],['6','6']])}
<p>Costo: calcular h es [[O(1)]] y luego se recorre la lista de esa posición. Si las listas son cortas (factor de carga n/M pequeño), todo es [[O(1)]] <b>esperado</b>. En el peor caso, todas las claves caen en la misma posición y la tabla se comporta como una lista: [[O(N)]].</p>

${LAB_HASH()}

<h2>4. Conjuntos</h2>
<p>Un conjunto (<code>set</code>) guarda elementos de un mismo tipo, <b>sin repetidos</b>. En Python (y en varios lenguajes) se implementa con hashing: los elementos son las claves. Por eso los elementos deben ser <b>hasheables</b>: un <code>tuple</code> sí, una <code>list</code> no.</p>
${tbl(['Estructura','Indexación','Inserción','Modificación','Borrado','Búsqueda'],[
['Conjunto','No aplica','[[O(1)]]','Borrado + inserción: [[O(1)]]','[[O(1)]]','[[O(1)]]']])}
<p>Esos [[O(1)]] son un análisis <b>amortizado</b> (se demuestra más adelante). Sirven, sobre todo, para <b>contar elementos distintos</b> y para preguntar «¿ya lo vi?» en [[O(1)]] (con una lista sería [[O(N)]]).</p>
${code(`valores = [20, 50, 30, 40, 50, 10]

a = set()
for v in valores:
    a.add(v)          # inserción: O(1)

b = set(valores)      # construir desde una lista: O(N)

print(len(a))         # 5: el 50 repetido no se guarda
print(40 in b)        # True: búsqueda O(1)
a.remove(50)          # borrado: O(1)`)}
<h3>Operaciones entre conjuntos</h3>
<p>Sea A un conjunto de M elementos y B uno de N elementos:</p>
${tbl(['Operador','Descripción','Complejidad'],[
['A == B, A != B','Igualdad y desigualdad','[[O(M + N)]]'],
['B <= A, B < A','Subconjunto y subconjunto propio','[[O(M + N)]]'],
['A | B','Unión','[[O(M + N)]]'],
['A &amp; B','Intersección','[[O(M + N)]]'],
['A - B','Diferencia (están en A pero no en B)','[[O(M + N)]]'],
['A ^ B','Diferencia simétrica (en A o en B, pero no en ambos)','[[O(M + N)]]']])}
${code(`c = set([0, 1, 1, 2, 3, 5, 8, 13, 21])
d = set([2, 3, 5, 7, 11, 13, 17, 19])

print(c & d)    # {2, 3, 5, 13}
print(c | d)    # {0, 1, 2, 3, 5, 7, 8, 11, 13, 17, 19, 21}
print(c - d)    # {0, 1, 8, 21}
print(c ^ d)    # {0, 1, 7, 8, 11, 17, 19, 21}
print(c <= d)   # False`)}
<p class="note">Python no garantiza el orden con el que imprime un conjunto: la salida puede salir como <code>{13, 2, 3, 5}</code>. Si hay que imprimir ordenado, usa <code>sorted(c)</code>.</p>

${LAB_SETS()}

<h2>5. Ejemplo: matrices diferentes</h2>
<p>Dadas M matrices de N × N con enteros no negativos, hay que contar cuántas son diferentes (iguales = mismos valores en las mismas celdas). La solución 1 guarda las matrices únicas en una <b>lista</b>; la solución 2, en un <b>conjunto</b>. Para meter una matriz en un conjunto hay que volverla hasheable (<code>tuple</code> de <code>tuple</code>). Los dos programas están explicados línea por línea más abajo, con su complejidad de ejecución y de memoria.</p>
<ul><li>Solución 1 (lista): cada <code>not in</code> recorre la lista de únicas, hasta M comparaciones: [[O(M(N² + M))]] según el conteo de la clase.</li>
<li>Solución 2 (conjunto): la pertenencia es [[O(1)]]: [[O(M·N²)]], que es lo mínimo posible porque hay que leer las M·N² celdas.</li>
<li>En memoria las dos son [[O(M·N²)]].</li></ul>
`,
quiz:[
{q:'¿Cuál es la idea central del hashing?', o:['Ordenar las claves y buscar con binaria','Guardar el elemento de clave k en la posición h(k) de un arreglo de tamaño M, con M ≪ |U|','Guardar todas las claves posibles en un arreglo gigante','Recorrer una lista enlazada hasta hallar la clave'], a:1, w:'La función h convierte la clave en una posición entre 0 y M − 1.'},
{q:'¿Cuál NO es propiedad de una buena función hash?', o:['Distribuye de forma homogénea','Es determinística','Es fácil de evaluar','Devuelve una posición distinta cada vez que se llama con la misma clave'], a:3, w:'Si no fuera determinística, no se podría buscar ni borrar.'},
{q:'Con h(x) = x % M, ¿cuándo chocan x e y?', o:['Cuando x = y','Cuando (x − y) % M = 0 con x ≠ y','Cuando x + y = M','Nunca si M es primo'], a:1, w:'Mismo residuo equivale a que la diferencia sea múltiplo de M.'},
{q:'¿Por qué conviene que M sea primo?', o:['Porque así no hay colisiones','Para evitar que los patrones de los datos se amontonen en pocas posiciones','Porque el arreglo ocupa menos memoria','Porque así h es más rápida'], a:1, w:'Con M primo la aritmética modular no favorece patrones. Las colisiones siguen existiendo.'},
{q:'Con 365 posiciones, ¿aproximadamente cuántas personas bastan para que la probabilidad de colisión pase del 50 %?', o:['Entre 20 y 23','Unas 183','Unas 365','Más de 1000'], a:0, w:'La cuenta de la clase da ~20 y la fórmula exacta 23. Las colisiones aparecen mucho antes de llenar la tabla.'},
{q:'¿Qué se guarda en cada posición del arreglo en el encadenamiento?', o:['Un solo elemento','Una lista enlazada de los elementos con ese h(k)','Un contador','El índice siguiente libre'], a:1, w:'Las colisiones se resuelven poniendo los elementos en una lista de esa posición.'},
{q:'M = 7 y se insertan 8, 14, 19, 3, 10, 9, 12, 1, 6, 15 con h(x) = x % 7. ¿Qué lista queda en la posición 1?', o:['8 → 1 → 15','8 → 15','1 → 8 → 15','14'], a:0, w:'8, 1 y 15 dan residuo 1 y entran en ese orden de llegada (al final de la lista).'},
{q:'Misma tabla (M = 7). ¿En qué posición queda el 19?', o:['2','3','5','6'], a:2, w:'19 % 7 = 5 (junto con el 12).'},
{q:'En el peor caso, buscar en una tabla hash con encadenamiento cuesta:', o:['O(1)','O(log N)','O(N)','O(N²)'], a:2, w:'Si todas las claves caen en la misma posición, la lista tiene N elementos.'},
{q:'¿Cuánto cuesta buscar, insertar o borrar en un conjunto de Python (análisis amortizado)?', o:['O(1)','O(log N)','O(N)','O(N log N)'], a:0, w:'Es una tabla hash: se calcula la posición y se mira una lista corta.'},
{q:'valores = [20, 50, 30, 40, 50, 10]; a = set(valores); print(len(a)). ¿Qué imprime?', o:['6','5','4','50'], a:1, w:'El 50 repetido no se guarda: los conjuntos no tienen repetidos.'},
{q:'c = {0, 1, 2, 3} y d = {2, 3, 4}. ¿Qué es c ^ d?', o:['{2, 3}','{0, 1, 2, 3, 4}','{0, 1, 4}','{0, 1}'], a:2, w:'La diferencia simétrica deja los que están en uno solo de los dos conjuntos.'},
{q:'A tiene M elementos y B tiene N. ¿Cuánto cuesta A & B?', o:['O(1)','O(min(M, N))','O(M + N)','O(M · N)'], a:2, w:'Según la tabla de la clase, las operaciones entre conjuntos cuestan O(M + N).'},
{q:'Para contar cuántos elementos distintos hay en una lista de N, lo más eficiente es:', o:['Comparar cada par: O(N²)','Meterlos en un set y usar len: O(N)','Ordenar y recorrer: O(N log N) es lo mejor posible','Usar una lista y not in: O(N)'], a:1, w:'Cada inserción en el set es O(1) amortizado. Ordenar también funciona, pero cuesta O(N log N).'},
{q:'Para guardar matrices (listas de listas) en un set hay que:', o:['Nada: un set acepta listas','Convertirlas a tuple de tuple, porque las listas no son hasheables','Convertirlas a string con split','Usar una lista de listas'], a:1, w:'Un elemento de un set debe ser hasheable (inmutable). Las listas no lo son.'},
{q:'Matrices diferentes: la solución con lista y la solución con set cuestan, respectivamente (conteo de la clase):', o:['O(M·N²) y O(M(N² + M))','O(M(N² + M)) y O(M·N²)','Las dos O(M·N²)','Las dos O(M²)'], a:1, w:'La lista paga hasta M comparaciones por cada matriz (not in); el set paga O(1).'}
]
}
);

const QHINTS2 = {
'u07-0': "# Ordenado: lo menor a la izquierda, lo mayor a la derecha\n#        8\n#     3     10\n#  1     9      <- 9 está a la IZQUIERDA del 8 pero es mayor: no es ABB",
'u07-1': "# Se revisa toda la descendencia, no solo al hijo\nfor x in (3, 1, 9):\n    print(x, '< 8 ?', x < 8)   # a la izquierda del 8 todo debe ser < 8",
'u07-2': "# Insertar 30, 20, 40, 10, 50, 25, 35\n# 30 queda de raíz; 20 < 30 a la izquierda, 40 > 30 a la derecha\n# 10 y 25 cuelgan del 20; 35 y 50 cuelgan del 40",
'u07-3': "# 50, 40, 35, 30, 25, 20, 10: cada uno es menor que todos los anteriores\n# siempre se va a la izquierda\nA = [50, 40, 35, 30, 25, 20, 10]\nprint(all(A[i] > A[i + 1] for i in range(len(A) - 1)))",
'u07-4': "# Mejor caso: cada nivel duplica los nodos: 1 + 2 + 4 + ... → niveles = log2(N) + 1\n# Peor caso: un solo nodo por nivel → N niveles\nN = 7\nprint(N, N.bit_length())",
'u07-5': "def insert(root, key):\n    if root is None:\n        return Node(key)\n    if key < root.key:\n        root.left = insert(root.left, key)   # baja un nivel por llamada\n    elif key > root.key:\n        root.right = insert(root.right, key)\n    return root",
'u07-6': "# raíz = 40 ... pero el menor es 5 y el mayor es 100\nbst.insert(40); bst.insert(5); bst.insert(100)\nprint(bst.root.key)   # 40: la raíz es el primero que llegó",
'u07-7': "# Buscar el 7 en el árbol 10 (5 (3, 7), 15)\n# 7 < 10 → izquierda; 7 > 5 → derecha; encontrado\n# Se tocaron 3 nodos de 5: nunca se miró el 15 ni el 3",
'u07-8': "# Hoja: el padre deja de apuntarla\nif padre.left is hoja:\n    padre.left = None\nelse:\n    padre.right = None",
'u07-9': "# Dos hijos: sucesor = menor del subárbol derecho\ncur = nodo.right\nwhile cur.left is not None:\n    cur = cur.left\nnodo.key = cur.key   # y se borra ese cur de abajo",
'u07-10': "# 10, 23, 8, 37, 5, 26, 9, 41\n#         10\n#      8      23\n#    5   9        37\n#               26  41\n# borrar 8 → lo reemplaza 9; borrar 10 → su sucesor es el menor de 23, 37, 26, 41",
'u07-11': "# Pre-orden: raíz, izquierdo, derecho\ndef pre(n):\n    if n:\n        print(n.key, end=' ')\n        pre(n.left)\n        pre(n.right)",
'u07-12': "# Pos-orden: izquierdo, derecho, raíz\ndef pos(n):\n    if n:\n        pos(n.left)\n        pos(n.right)\n        print(n.key, end=' ')",
'u07-13': "# En-orden: izquierdo, raíz, derecho\ndef en(n):\n    if n:\n        en(n.left)\n        print(n.key, end=' ')\n        en(n.right)\n# por la regla de orden siempre sale de menor a mayor",
'u07-14': "bst = BinarySearchTree()\nfor x in (10, 5, 15, 3, 7):\n    bst.insert(x)\nprint(bst.search(9))      # no está\nbst.delete(5)              # dos hijos: lo reemplaza el menor de la derecha (7)\nprint(bst.inOrder())",
'u07-15': "def en(n, res):\n    if n:\n        en(n.left, res)    # cada nodo entra\n        res.append(n.key)  # y sale una sola vez\n        en(n.right, res)",
'u08-0': "# Equilibrado en cada nodo: |altura(izq) - altura(der)| <= 1\n#     5            5\n#   3   8        3\n#                  2   <- el 5 tiene izq de altura 2 y der de altura 0",
'u08-1': "def altura(n):\n    return n.height if n else 0     # vacío = 0\nhoja = Node(7)\nprint(hoja.height)               # 1\n# n.height = 1 + max(altura(n.left), altura(n.right))",
'u08-2': "def balance(n):\n    return altura(n.left) - altura(n.right)\nprint(3 - 1)   # |f| > 1 → desequilibrado",
'u08-3': "# Izquierda-izquierda: el desequilibrio viene de un lado solo\n#      z            y\n#     y     →     x     z\n#   x\n# rotación simple a la derecha",
'u08-4': "# Izquierda-derecha: el desequilibrio viene del lado contrario del hijo\n#     z            z           x\n#   y     →      x     →    y     z\n#     x        y\n# 1) izquierda sobre y  2) derecha sobre z",
'u08-5': "# 10, 20, 30\n# 10\n#    20     →  f(10) = 0 - 2 = -2 → derecha-derecha\n#       30    rotación simple a la izquierda → 20 queda de raíz",
'u08-6': "# 30, 10, 20\n#    30\n#  10        f(30) = 2; el hijo 10 tiene f = -1 → doble\n#    20     1) izquierda sobre 10   2) derecha sobre 30",
'u08-7': "def rotar_der(z):\n    y = z.left\n    z.left = y.right\n    y.right = z        # tres reasignaciones: sin ciclos\n    return y",
'u08-8': "# Camino de la inserción a la raíz: a lo sumo log2(N) nodos\n# en cada nodo: recalcular altura (1 operación) y quizá rotar (O(1))\nimport math\nprint(math.floor(math.log2(1000)) + 1)   # 10 niveles para 1000 nodos",
'u08-9': "# Insertar 1..7 con rotaciones:\n#        4\n#     2     6\n#    1 3   5 7",
'u08-10': "# Altura O(log N) en el peor caso: se baja una rama\ndef buscar(n, k):\n    while n and n.key != k:\n        n = n.left if k < n.key else n.right\n    return n is not None",
'u08-11': "class Node(object):\n    def __init__(self, key):\n        self.key = key\n        self.left = None\n        self.right = None\n        self.height = 1   # el dato extra del AVL",
'u08-12': "# 14, 6, 24, 35, 59\n#   14\n# 6    24\n#         35\n#            59   → f(24) = 0 - 2",
'u08-13': "# Al borrar baja la altura de un subárbol: el padre puede desequilibrarse,\n# luego el abuelo... se revisa todo el camino hasta la raíz",
'u08-14': "def _leftRotate(self, z):\n    y = z.right\n    aux = y.left\n    y.left = z\n    z.right = aux\n    z.height = 1 + max(...)   # primero z, que ahora quedó debajo\n    y.height = 1 + max(...)   # luego y, que depende de z\n    return y",
'u09-0': "A = [None] * 7        # arreglo de tamaño M\ndef h(k):\n    return k % 7      # k → posición entre 0 y 6\nA[h(30)] = 30",
'u09-1': "h = lambda k: k % 7\nprint(h(30), h(30))        # igual cada vez: determinística",
'u09-2': "x, y, M = 8, 15, 7\nprint(x % M == y % M, (x - y) % M == 0)   # lo mismo",
'u09-3': "# M = 8: todos los múltiplos de 4 caen en solo 2 posiciones\nprint(sorted({k % 8 for k in range(4, 44, 4)}))\n# M = 7: se reparten\nprint(sorted({k % 7 for k in range(4, 44, 4)}))",
'u09-4': "p = 1.0\nfor i in range(23):\n    p *= (365 - i) / 365   # probabilidad de que todos sean distintos\nprint(1 - p)               # ≈ 0,507",
'u09-5': "M = 7\nA = [[] for _ in range(M)]   # cada posición es una lista\nA[8 % M].append(8)\nA[1 % M].append(1)           # colisión: se encadena",
'u09-6': "M = 7\nA = [[] for _ in range(M)]\nfor x in (8, 14, 19, 3, 10, 9, 12, 1, 6, 15):\n    A[x % M].append(x)\nprint(A[1])",
'u09-7': "print(19 % 7)",
'u09-8': "# Peor caso: todas las claves en la misma lista\nM = 7\nA = [[] for _ in range(M)]\nfor x in range(0, 70, 7):\n    A[x % M].append(x)   # todas en A[0]\nprint(len(A[0]))",
'u09-9': "s = set()\ns.add(5)         # insertar: O(1)\nprint(5 in s)    # buscar: O(1)\ns.remove(5)      # borrar: O(1)",
'u09-10': "valores = [20, 50, 30, 40, 50, 10]\na = set(valores)\nprint(len(a))",
'u09-11': "c = {0, 1, 2, 3}\nd = {2, 3, 4}\nprint(c ^ d)   # en uno solo de los dos",
'u09-12': "# Para A & B se recorre un conjunto y se consulta el otro en O(1)\nA, B = {1, 2, 3}, {3, 4}\nprint({x for x in A if x in B})",
'u09-13': "datos = [4, 7, 4, 1, 7, 7]\nprint(len(set(datos)))   # O(N): cada add es O(1)",
'u09-14': "S = set()\nm = [[1, 2], [3, 4]]\n# S.add(m)                # TypeError: unhashable type: 'list'\nS.add(tuple(tuple(f) for f in m))",
'u09-15': "# lista: for u in unicas: if u == m  → hasta M comparaciones por matriz\nunicas = []\nif m not in unicas:       # O(M)\n    unicas.append(m)\n# set: if m_tupla not in vistos → O(1)"
};

/* ============ Resumen del segundo corte ============ */
const SUMMARY2 = () => `
${arrTitle('Resumen del segundo corte')}
<p class="lead">La tabla que hay que saber de memoria, las trampas más comunes y un simulacro con preguntas de las unidades 07 a 12.</p>
<div class="exam-intro"><a class="btn primary" href="#quiz">Ir al simulacro del segundo corte</a><span class="lab-sub" style="margin:0">${EXAM_SIZE} preguntas al azar entre ${cutUnits(2).reduce((n,u)=>n+u.quiz.length,0)}</span></div>
${KEY}
<h2>Estructuras</h2>
${tbl(['Estructura','Indexación','Inserción','Modificación','Borrado','Búsqueda'],[
['ABB (h = altura)','Solo la raíz: [[O(1)]]','[[O(h)]]; peor caso [[O(N)]]','Borrar + insertar','[[O(h)]]; peor caso [[O(N)]]','[[O(h)]]; peor caso [[O(N)]]'],
['AVL','[[O(log₂N)]] menor y mayor','[[O(log₂N)]]','[[O(log₂N)]]','[[O(log₂N)]]','[[O(log₂N)]]'],
['Tabla hash (encadenamiento)','No aplica','[[O(1)]] esperado; peor caso [[O(N)]]','Borrar + insertar','[[O(1)]] esperado','[[O(1)]] esperado'],
['Conjunto (set)','No aplica','[[O(1)]] amortizado','Borrado + inserción','[[O(1)]] amortizado','[[O(1)]] amortizado'],
['Diccionario (dict)','No aplica','[[O(1)]] amortizado','[[O(1)]] (cambiar el valor de una clave)','[[O(1)]] amortizado','[[O(1)]] amortizado'],
['Montículo (primer corte)','Cima [[O(1)]]','[[O(log₂N)]]','[[O(N)]]','[[O(log₂N)]] cima; [[O(N)]] otro','[[O(N)]]']])}
<h2>Algoritmos y operaciones</h2>
${tbl(['Operación','Costo','Idea'],[
['Recorridos (pre, en, pos)','[[O(N)]]','Cada nodo se visita una vez'],
['En-orden de un ABB','[[O(N)]]','Sale ordenado de menor a mayor'],
['Rotación simple o doble','[[O(1)]]','Solo cambian referencias'],
['Actualizar alturas en el AVL','[[O(log₂N)]]','Solo el camino hasta la raíz'],
['Operaciones entre conjuntos (| &amp; - ^ == &lt;=)','[[O(M + N)]]','Recorrer uno y consultar el otro en [[O(1)]]'],
['Contar elementos distintos con set','[[O(N)]]','N inserciones de [[O(1)]]'],
['Intersección de A (M) y B (N) con set','[[O(M + N)]]','A a set; cada elemento de B se consulta en [[O(1)]]'],
['Suma S: contar parejas','[[O(N)]] con set; [[O(N log₂N)]] ordenando; [[O(N²)]] con dos ciclos','Para cada x, ¿está S − x? Se descarta 2·x = S y se divide entre 2'],
['Conteo de ocurrencias con dict','[[O(N)]]','<code>d[x] = d.get(x, 0) + 1</code>'],
['Rango con suma S','[[O(N)]] con acumulados y dict; [[O(N²)]] con dos ciclos','Si suma − S ya es clave, el rango empieza después de ella'],
['BFS o DFS en un grafo (N nodos, M aristas)','[[O(N + M)]]','Cola (BFS) o pila (DFS); cada nodo una vez y cada arista dos'],
['Saltos mínimos desde un nodo','[[O(N + M)]]','BFS con <code>hops[v] = hops[u] + 1</code>'],
['Componentes conectados','[[O(N + M)]]','Un recorrido por cada nodo sin visitar; no es O(N·(N + M))'],
['Grafo: matriz de adyacencia / dict de conjuntos','[[O(N²)]] / [[O(N + M)]] de memoria','Consultar una arista cuesta [[O(1)]] en ambos'],
['Árbol de prefijos: insertar, buscar, borrar (palabra de L letras)','[[O(L)]]','No depende de cuántas palabras (N) haya; listar las que comparten un prefijo cuesta [[O(L + E)]]']])}
<h3>Resumen del curso</h3>
${TABLA_CURSO()}
<h2>26 trampas de parcial</h2>
<ol>
<li>En un ABB la regla de orden vale para <b>toda la descendencia</b>, no solo para el hijo directo.</li>
<li>Un ABB <b>no tiene repetidos</b>: una inserción repetida no cambia nada.</li>
<li>Un ABB <b>no está equilibrado por sí solo</b>: insertar en orden lo vuelve una lista, [[O(N)]].</li>
<li>La raíz de un ABB <b>no</b> es el menor, ni el mayor, ni la mediana.</li>
<li>Borrar con dos hijos: el reemplazo es el <b>menor del subárbol derecho</b> (o el mayor del izquierdo). Si piden «menor de los mayores», es el primero.</li>
<li>El <b>en-orden</b> de un ABB sale ordenado; el pre-orden empieza por la raíz; el pos-orden termina en la raíz.</li>
<li>Al leer el árbol dibujado, recorre <b>siempre subárbol completo</b>, no nivel por nivel.</li>
<li>En un AVL, f = altura(izq) − altura(der) (en el código). Desequilibrado es |f| &gt; 1, no f ≠ 0.</li>
<li>El caso se decide por <b>dónde</b> entró el elemento que desequilibró: izquierda-izquierda y derecha-derecha son simples; los cruzados son dobles.</li>
<li>Se re-equilibra el <b>nodo desequilibrado más bajo</b> del camino hacia la raíz.</li>
<li>Al rotar, recalcula primero la altura del nodo que baja y luego la del que sube.</li>
<li>Una buena función hash es determinística; <code>x % M</code> funciona mejor con M primo.</li>
<li>Con encadenamiento, el peor caso de buscar es [[O(N)]] (todos en una lista); el caso esperado es [[O(1)]].</li>
<li>Un <code>set</code> solo guarda elementos hasheables: <code>tuple</code> sí, <code>list</code> no. Su orden al imprimir no está garantizado.</li>
<li>El [[O(1)]] del hashing es <b>esperado y amortizado</b>. E[largo de la lista] = |S| / M = α. Si α pasa el máximo, se agranda el arreglo y se re-hashea ([[O(N)]] ocasional).</li>
<li>Suma S con set: descarta <code>2·x = S</code> (no se empareja consigo mismo) y devuelve <code>c // 2</code> (cada pareja se cuenta dos veces).</li>
<li><code>{}</code> es un diccionario vacío; el conjunto vacío es <code>set()</code>. <code>d[k]</code> con clave inexistente da <b>KeyError</b>; <code>d.get(k, 0)</code> no.</li>
<li>Rango suma S: se guarda el acumulado <b>después</b> de preguntar por <code>suma − S</code>, y el diccionario empieza con <code>{0: -1}</code> para los rangos que arrancan en el índice 0.</li>
<li>BFS marca el nodo <b>al encolarlo</b> y DFS lo marca <b>al desapilarlo</b>. Ambos cuestan [[O(N + M)]], no [[O(N · M)]].</li>
<li>Saltos mínimos: un nodo que el BFS nunca alcanzó no tiene 0 saltos. Usa −1 o infinito, o pregunta <code>b in hops</code>.</li>
<li>Componentes conectados: se recorre desde cada nodo <b>sin visitar</b> y se cuenta uno por cada recorrido. El costo total sigue siendo [[O(N + M)]].</li>
<li>Una matriz de adyacencia gasta [[O(N²)]] de memoria aunque haya pocas aristas; el diccionario de conjuntos gasta [[O(N + M)]].</li>
<li>En un trie, un camino que existe no es una palabra: hay que mirar <code>end</code>. <code>search('pe')</code> da False aunque PERA exista. Cuesta [[O(L)]] sin importar N.</li>
<li><code>startsWithPrefix</code> devuelve True solo si el prefijo tiene <b>hijos</b>: con solo «mar» en el árbol, <code>startsWithPrefix('mar')</code> es False.</li>
<li>Borrar en un trie: tres casos (no está / tiene hijos: solo <code>end = False</code> / hoja: borrar hacia atrás hasta un nodo terminal o con más hijos).</li>
<li>El recorrido del trie sigue el orden de <b>inserción</b> de las letras, no el alfabético.</li>
</ol>
<h2>Notas de revisión del material</h2>
<p>Al comparar las diapositivas con el código aparecen estos detalles. En el parcial usa la versión que dé el profesor.</p>
${tbl(['Tema','En el material','Correcto o a tener en cuenta'],[
['Factor de equilibrio','Teoría: altura(der) − altura(izq). Código de la práctica: altura(izq) − altura(der)','Solo cambia el signo; el criterio |f| ≤ 1 es el mismo'],
['Inserción en el ABB (pseudocódigo)','Una condición compara <code>e &gt; right.key</code>','Es <code>e &gt; q.key</code>'],
['Búsqueda en el ABB','La tabla resumen anota [[O(N)]]','Es [[O(h)]]: [[O(N)]] solo en el peor caso (árbol en fila)'],
['Paradoja del cumpleaños','La cuenta de la clase da N &gt; 19,61 (≈ 20)','La fórmula exacta da 23 personas'],
['Matrices diferentes, solución 1','La clase cuenta el <code>not in</code> como M','Cada comparación de matrices puede costar hasta N²; a rigor el peor caso es [[O(M²·N²)]]'],
['Borrado con dos hijos','Se usa el sucesor','También vale el predecesor; confirma cuál usa tu profesor'],
['Rango suma S, solución 2','Guarda <code>acumulado[suma] = k</code> antes de preguntar y no inicia con el 0','Falla con un rango que empieza en el índice 0 (A = [5], S = 5) y con S = 0. Inicia con <code>{0: -1}</code> y pregunta antes de guardar'],
['Suma S con set','La diapositiva compara <code>Ai ≠ S/2</code>','Con enteros, <code>2*x != S</code> evita los decimales; la idea es la misma'],
['Borrado del trie (<code>delete</code>)','En el caso 2 (el nodo tiene hijos) cambia <code>end</code> pero no resta de <code>count</code> ni devuelve nada','Con insert(\'mar\'), insert(\'maria\'), delete(\'mar\') queda count = 2 con una sola palabra. Trázalo con el código tal cual si el parcial lo pide; corregirlo es restar 1 (si end era True) y devolver True'],
['Seis grados de separación','Inicia <code>hops = 0</code> en todos los nodos y pregunta <code>hops[B] &lt;= 6</code>','Un nodo inalcanzable queda con 0 y responde «si» (la consulta 0 3 del ejemplo debería dar «no»). Además, un usuario sin relaciones no está en el diccionario (KeyError). Usa <code>b in hops</code> o infinito']])}
`;

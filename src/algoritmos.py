"""Implementações dos algoritmos de ordenação avaliados no trabalho.

Os dois Quick Sorts usam exatamente o mesmo particionamento (Lomuto, com o
elemento do meio como pivô), para que a única diferença entre eles seja
recursão x pilha explícita.
"""


def _particionar(v, ini, fim):
    meio = (ini + fim) // 2
    v[meio], v[fim] = v[fim], v[meio]
    pivo = v[fim]
    i = ini - 1
    for j in range(ini, fim):
        if v[j] <= pivo:
            i += 1
            v[i], v[j] = v[j], v[i]
    v[i + 1], v[fim] = v[fim], v[i + 1]
    return i + 1


def quick_sort_recursivo(v):
    def _qs(ini, fim):
        if ini < fim:
            p = _particionar(v, ini, fim)
            _qs(ini, p - 1)
            _qs(p + 1, fim)

    _qs(0, len(v) - 1)
    return v


def quick_sort_iterativo(v):
    pilha = [(0, len(v) - 1)]
    while pilha:
        ini, fim = pilha.pop()
        if ini < fim:
            p = _particionar(v, ini, fim)
            # Empilha a maior parte primeiro: a menor é processada antes,
            # mantendo a pilha em O(log n).
            if p - ini > fim - p:
                pilha.append((ini, p - 1))
                pilha.append((p + 1, fim))
            else:
                pilha.append((p + 1, fim))
                pilha.append((ini, p - 1))
    return v


def merge_sort(v):
    aux = [0] * len(v)

    def _intercalar(ini, meio, fim):
        aux[ini:fim + 1] = v[ini:fim + 1]
        i, j, k = ini, meio + 1, ini
        while i <= meio and j <= fim:
            if aux[i] <= aux[j]:
                v[k] = aux[i]
                i += 1
            else:
                v[k] = aux[j]
                j += 1
            k += 1
        while i <= meio:
            v[k] = aux[i]
            i += 1
            k += 1
        # O que sobra da metade direita já está na posição correta.

    def _ms(ini, fim):
        if ini < fim:
            meio = (ini + fim) // 2
            _ms(ini, meio)
            _ms(meio + 1, fim)
            _intercalar(ini, meio, fim)

    _ms(0, len(v) - 1)
    return v


ALGORITMOS = {
    "QuickSort Recursivo": quick_sort_recursivo,
    "QuickSort Iterativo": quick_sort_iterativo,
    "MergeSort": merge_sort,
}

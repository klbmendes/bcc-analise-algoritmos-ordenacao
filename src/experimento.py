"""Executa a amostragem piloto, calcula o número de repetições necessário
(erro de 5%, confiança de 95%) e roda os experimentos finais.

Uso: python src/experimento.py
"""
import csv
import gc
import math
import platform
import random
import sys
import time
from pathlib import Path

from scipy import stats

from algoritmos import ALGORITMOS

TAMANHO = 100_000
SEMENTE = 42
N_PILOTO = 30
ERRO = 0.05
CONFIANCA = 0.95

RAIZ = Path(__file__).resolve().parent.parent
DADOS = RAIZ / "data"


def gerar_entrada():
    rng = random.Random(SEMENTE)
    return [rng.randint(0, 1_000_000) for _ in range(TAMANHO)]


def medir(func, entrada):
    v = entrada.copy()
    gc.collect()
    gc.disable()
    t0 = time.perf_counter()
    func(v)
    t1 = time.perf_counter()
    gc.enable()
    return t1 - t0, v


def rodar(entrada, esperado, repeticoes, rng):
    """Executa os algoritmos em rodadas; a ordem dentro de cada rodada é
    sorteada para que variações do ambiente não favoreçam nenhum deles."""
    linhas = []
    nomes = list(ALGORITMOS)
    for r in range(1, repeticoes + 1):
        rng.shuffle(nomes)
        for nome in nomes:
            tempo, saida = medir(ALGORITMOS[nome], entrada)
            if saida != esperado:
                raise RuntimeError(f"{nome} não ordenou corretamente")
            linhas.append({"algoritmo": nome, "execucao": r, "tempo_s": tempo})
        print(f"  rodada {r}/{repeticoes}", end="\r", flush=True)
    print()
    return linhas


def salvar(linhas, caminho):
    with open(caminho, "w", newline="") as f:
        w = csv.DictWriter(f, fieldnames=["algoritmo", "execucao", "tempo_s"])
        w.writeheader()
        w.writerows(linhas)


def repeticoes_necessarias(tempos):
    n = len(tempos)
    media = sum(tempos) / n
    s = stats.tstd(tempos)
    t = stats.t.ppf(1 - (1 - CONFIANCA) / 2, n - 1)
    return math.ceil((t * s / (ERRO * media)) ** 2), media, s, t


def main():
    sys.setrecursionlimit(10_000)
    DADOS.mkdir(exist_ok=True)
    entrada = gerar_entrada()
    esperado = sorted(entrada)
    with open(DADOS / "entrada.csv", "w") as f:
        f.write("valor\n" + "\n".join(map(str, entrada)) + "\n")

    rng = random.Random(SEMENTE)
    print(f"Python {platform.python_version()} | {platform.processor() or platform.machine()}")
    print(f"Amostragem piloto: {N_PILOTO} execuções por algoritmo")
    piloto = rodar(entrada, esperado, N_PILOTO, rng)
    salvar(piloto, DADOS / "piloto.csv")

    calc = []
    for nome in ALGORITMOS:
        tempos = [l["tempo_s"] for l in piloto if l["algoritmo"] == nome]
        n, media, s, t = repeticoes_necessarias(tempos)
        calc.append({"algoritmo": nome, "n_piloto": N_PILOTO, "media_s": media,
                     "desvio_s": s, "t_critico": t, "n_necessario": n})
        print(f"{nome}: média={media:.4f}s s={s:.4f}s -> n={n}")
    with open(DADOS / "calculo_n.csv", "w", newline="") as f:
        w = csv.DictWriter(f, fieldnames=list(calc[0]))
        w.writeheader()
        w.writerows(calc)

    # Nunca menos que o piloto, para manter a aproximação normal confiável.
    n_final = max(N_PILOTO, max(c["n_necessario"] for c in calc))
    print(f"Experimento final: {n_final} execuções por algoritmo")
    final = rodar(entrada, esperado, n_final, rng)
    salvar(final, DADOS / "resultados.csv")


if __name__ == "__main__":
    main()

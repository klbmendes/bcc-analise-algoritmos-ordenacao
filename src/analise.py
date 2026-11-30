"""Análise estatística dos resultados: intervalos de confiança de 95%,
ANOVA de um fator e teste de Tukey HSD. Gera tabelas (CSV) e gráficos.

Uso: python src/analise.py
"""
from itertools import combinations
from pathlib import Path

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import pandas as pd
from scipy import stats

RAIZ = Path(__file__).resolve().parent.parent
DADOS = RAIZ / "data"
SAIDA = RAIZ / "results"
CONFIANCA = 0.95
ORDEM = ["QuickSort Recursivo", "QuickSort Iterativo", "MergeSort"]


def intervalo(tempos):
    n = len(tempos)
    media = tempos.mean()
    s = tempos.std(ddof=1)
    t = stats.t.ppf(1 - (1 - CONFIANCA) / 2, n - 1)
    h = t * s / n ** 0.5
    return {"n": n, "media_s": media, "desvio_s": s, "ic_inf_s": media - h,
            "ic_sup_s": media + h, "erro_relativo": h / media}


def main():
    SAIDA.mkdir(exist_ok=True)
    df = pd.read_csv(DADOS / "resultados.csv")
    grupos = {a: df.loc[df.algoritmo == a, "tempo_s"].to_numpy() for a in ORDEM}

    ic = pd.DataFrame([{"algoritmo": a, **intervalo(grupos[a])} for a in ORDEM])
    ic.to_csv(SAIDA / "intervalos_confianca.csv", index=False)
    print(ic.to_string(index=False))

    sobrep = []
    for a, b in combinations(ORDEM, 2):
        ra, rb = ic.set_index("algoritmo").loc[[a, b]].to_dict("records")
        sobrep.append({"par": f"{a} x {b}",
                       "sobrepoe": ra["ic_inf_s"] <= rb["ic_sup_s"] and rb["ic_inf_s"] <= ra["ic_sup_s"]})
    sobrep = pd.DataFrame(sobrep)
    sobrep.to_csv(SAIDA / "sobreposicao_ic.csv", index=False)
    print(sobrep.to_string(index=False))

    f, p = stats.f_oneway(*grupos.values())
    pd.DataFrame([{"F": f, "p_valor": p}]).to_csv(SAIDA / "anova.csv", index=False)
    print(f"ANOVA: F={f:.3f} p={p:.3e}")

    tk = stats.tukey_hsd(*grupos.values())
    ci = tk.confidence_interval(CONFIANCA)
    linhas = []
    for i, j in combinations(range(len(ORDEM)), 2):
        linhas.append({"grupo_1": ORDEM[i], "grupo_2": ORDEM[j],
                       "diferenca_media_s": tk.statistic[i, j],
                       "ic_inf_s": ci.low[i, j], "ic_sup_s": ci.high[i, j],
                       "p_valor": tk.pvalue[i, j],
                       "significativo": tk.pvalue[i, j] < 1 - CONFIANCA})
    tukey = pd.DataFrame(linhas)
    tukey.to_csv(SAIDA / "tukey.csv", index=False)
    print(tukey.to_string(index=False))

    rotulos = ["QS Recursivo", "QS Iterativo", "MergeSort"]
    fig, ax = plt.subplots(figsize=(6, 3.5))
    ax.errorbar(rotulos, ic.media_s, yerr=ic.media_s - ic.ic_inf_s, fmt="o",
                capsize=6, color="black")
    ax.set_ylabel("Tempo médio (s)")
    ax.set_title("Média e IC 95% do tempo de execução")
    ax.grid(axis="y", alpha=0.3)
    fig.tight_layout()
    fig.savefig(SAIDA / "intervalos_confianca.png", dpi=200)

    fig, ax = plt.subplots(figsize=(6, 3.5))
    ax.boxplot(list(grupos.values()), tick_labels=rotulos,
               medianprops={"color": "black"})
    ax.set_ylabel("Tempo (s)")
    ax.set_title("Distribuição dos tempos de execução")
    ax.grid(axis="y", alpha=0.3)
    fig.tight_layout()
    fig.savefig(SAIDA / "boxplot.png", dpi=200)


if __name__ == "__main__":
    main()

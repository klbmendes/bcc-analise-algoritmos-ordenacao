# Trabalho 2 – Análise Experimental de Algoritmos de Ordenação

Análise de Algoritmos (FURB) – Prof. Artur Ricardo Bizon
Integrantes: Karina Mendes, Daniel Neves, Yuri Rabelo

Quick Sort recursivo, Quick Sort iterativo e Merge Sort em Python, com análise estatística (IC 95%, ANOVA e Tukey HSD).

## Estrutura

- `src/algoritmos.py`: implementações
- `src/experimento.py`: amostragem piloto, cálculo de n (erro de 5%, 95% de confiança) e execuções finais
- `src/analise.py`: intervalos de confiança, ANOVA, Tukey e gráficos
- `data/`: entrada (`entrada.csv`), piloto (`piloto.csv`), cálculo de n (`calculo_n.csv`) e tempos finais (`resultados.csv`)
- `results/`: tabelas da análise (CSV) e gráficos
- `relatorio/`: relatório (.docx) e o script que o gera

## Como executar

```bash
pip install -r requirements.txt
python src/experimento.py
python src/analise.py
```

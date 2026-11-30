const fs = require("fs");
const path = require("path");
const {
  Document, Packer, Paragraph, TextRun, ImageRun, Table, TableRow, TableCell,
  AlignmentType, WidthType, BorderStyle, HeadingLevel,
} = require("docx");

const R = path.join(__dirname, "..", "results");
const FONT = "Times New Roman";
const cm = (v) => Math.round(v * 567);

const p = (text, opts = {}) => new Paragraph({
  alignment: AlignmentType.JUSTIFIED,
  indent: opts.noIndent ? undefined : { firstLine: cm(1.27) },
  spacing: { before: 120, after: 0 },
  children: (Array.isArray(text) ? text : [text]).map((t) =>
    typeof t === "string" ? new TextRun(t) : new TextRun(t)),
});
const h = (text) => new Paragraph({ heading: HeadingLevel.HEADING_1, children: [new TextRun(text)] });
const center = (runs, size, opts = {}) => new Paragraph({
  alignment: AlignmentType.CENTER, spacing: { before: opts.before ?? 0, after: opts.after ?? 0 },
  children: runs.map((t) => new TextRun({ text: t, size, bold: opts.bold, font: FONT })),
});
const caption = (text) => new Paragraph({
  alignment: AlignmentType.CENTER, spacing: { before: 120, after: 120 }, keepNext: true,
  children: [new TextRun({ text, size: 20, bold: true, font: "Helvetica" })],
});
const img = (file) => new Paragraph({
  alignment: AlignmentType.CENTER, spacing: { before: 120 }, keepNext: true,
  children: [new ImageRun({ type: "png", data: fs.readFileSync(path.join(R, file)),
    transformation: { width: 420, height: 245 } })],
});

const borda = { style: BorderStyle.SINGLE, size: 4, color: "000000" };
function tabela(cab, linhas, larguras) {
  const total = larguras.reduce((a, b) => a + b, 0);
  const cel = (t, bold, w) => new TableCell({
    width: { size: w, type: WidthType.DXA },
    borders: { top: borda, bottom: borda, left: borda, right: borda },
    margins: { top: 40, bottom: 40, left: 80, right: 80 },
    children: [new Paragraph({ alignment: AlignmentType.CENTER,
      children: [new TextRun({ text: t, bold, size: 20, font: FONT })] })],
  });
  return new Table({
    width: { size: total, type: WidthType.DXA }, columnWidths: larguras,
    alignment: AlignmentType.CENTER,
    rows: [new TableRow({ tableHeader: true, children: cab.map((t, i) => cel(t, true, larguras[i])) }),
      ...linhas.map((l) => new TableRow({ children: l.map((t, i) => cel(t, false, larguras[i])) }))],
  });
}

const doc = new Document({
  styles: {
    default: { document: { run: { font: FONT, size: 24 } } },
    paragraphStyles: [{
      id: "Heading1", name: "Heading 1", basedOn: "Normal", next: "Normal", quickFormat: true,
      run: { font: FONT, size: 26, bold: true },
      paragraph: { spacing: { before: 240, after: 0 }, keepNext: true, outlineLevel: 0 },
    }],
  },
  sections: [{
    properties: { page: { size: { width: 11906, height: 16838 },
      margin: { top: cm(3.5), bottom: cm(2.5), left: cm(3), right: cm(3) } } },
    children: [
      center(["Análise Experimental dos Algoritmos Quick Sort Recursivo,"], 32, { bold: true, before: 240 }),
      center(["Quick Sort Iterativo e Merge Sort"], 32, { bold: true, after: 240 }),
      center(["Karina Mendes, Daniel Neves, Yuri Rabelo"], 24, { bold: true, after: 240 }),
      center(["Departamento de Sistemas e Computação"], 24),
      center(["Universidade Regional de Blumenau (FURB) – Blumenau, SC – Brasil"], 24),
      center(["Análise de Algoritmos – Prof. Artur Ricardo Bizon"], 24, { after: 240 }),

      h("1. Introdução"),
      p("Ordenação é um dos problemas mais estudados em computação, e algoritmos com a mesma complexidade assintótica podem apresentar desempenhos práticos diferentes por conta de constantes, uso de memória e padrão de acesso aos dados. Este trabalho implementa três algoritmos: Quick Sort recursivo, Quick Sort iterativo e Merge Sort, e compara experimentalmente seus tempos de execução.", { noIndent: true }),
      p("O Quick Sort tem custo O(n log n) no caso médio e O(n²) no pior caso, ordenando no próprio vetor. O Merge Sort tem custo O(n log n) em todos os casos, mas usa um vetor auxiliar de tamanho n. A versão iterativa do Quick Sort substitui a pilha de chamadas por uma pilha explícita. O objetivo é verificar, com rigor estatístico, qual dos três é mais rápido para uma mesma entrada e se a diferença entre as duas versões do Quick Sort é significativa."),

      h("2. Metodologia"),
      p("Os algoritmos foram implementados em Python 3.13 e executados em um processador Intel Xeon de 2,1 GHz com Linux. As duas versões do Quick Sort usam o mesmo particionamento de Lomuto, com o elemento central como pivô, de modo que a única diferença entre elas é o uso de recursão ou de pilha explícita. Na versão iterativa, a maior partição é empilhada primeiro, o que mantém a pilha em O(log n). O Merge Sort é a versão top-down com um único vetor auxiliar alocado no início.", { noIndent: true }),
      p("A entrada é um vetor de 100.000 inteiros aleatórios entre 0 e 1.000.000, gerado com semente fixa (42). Todos os algoritmos ordenam uma cópia desse mesmo vetor em todas as execuções. O tempo foi medido com time.perf_counter, considerando apenas a ordenação, com o coletor de lixo desativado durante a medição. Para evitar que variações do ambiente favoreçam algum algoritmo, cada rodada executa os três em ordem sorteada. A saída de cada execução foi comparada com o resultado de sorted() para validar a corretude."),
      p("Foi feita uma amostragem piloto de 30 execuções por algoritmo. A partir dela, o número de execuções necessário para um erro relativo de 5% com 95% de confiança foi estimado por n = (t · s / (e · x̄))², em que t é o valor crítico da distribuição t de Student com 29 graus de liberdade (2,045), s é o desvio padrão amostral, x̄ é a média e e = 0,05. O experimento final foi executado com o maior n obtido entre os três algoritmos, aplicado a todos."),
      p("Na análise, foram calculados os intervalos de confiança de 95% da média de cada algoritmo e verificada a sobreposição entre eles. Para os pares cujos intervalos se sobrepuseram, aplicou-se ANOVA de um fator seguida do teste de Tukey HSD, com nível de significância de 5%. A análise usou as bibliotecas SciPy e pandas."),
      p(["O código e os dados (CSV) estão disponíveis em: ", { text: "[INSERIR LINK DO REPOSITÓRIO GITHUB]", bold: true }, "."]),

      h("3. Resultados"),
      p("A Tabela 1 apresenta a amostragem piloto e o número de execuções estimado. O Merge Sort apresentou maior variabilidade e exigiu 39 execuções; esse valor foi adotado para os três algoritmos.", { noIndent: true }),
      caption("Tabela 1. Amostragem piloto (30 execuções) e número de execuções necessário"),
      tabela(["Algoritmo", "Média (s)", "Desvio (s)", "n necessário"], [
        ["Quick Sort Recursivo", "0,1373", "0,0144", "19"],
        ["Quick Sort Iterativo", "0,1416", "0,0146", "18"],
        ["Merge Sort", "0,2059", "0,0313", "39"],
      ], [3000, 1800, 1800, 1800]),
      p("A Tabela 2 apresenta os resultados das 39 execuções finais. Em todos os casos, o erro relativo obtido ficou abaixo dos 5% definidos. As Figuras 1 e 2 mostram, respectivamente, os intervalos de confiança e a distribuição dos tempos."),
      caption("Tabela 2. Resultados finais (39 execuções) e intervalos de confiança de 95%"),
      tabela(["Algoritmo", "Média (s)", "Desvio (s)", "IC 95% (s)", "Erro rel."], [
        ["Quick Sort Recursivo", "0,1404", "0,0153", "[0,1355; 0,1454]", "3,5%"],
        ["Quick Sort Iterativo", "0,1435", "0,0179", "[0,1377; 0,1493]", "4,0%"],
        ["Merge Sort", "0,2093", "0,0268", "[0,2006; 0,2180]", "4,2%"],
      ], [2600, 1300, 1300, 2000, 1200]),
      img("intervalos_confianca.png"),
      caption("Figura 1. Média e intervalo de confiança de 95% do tempo de execução"),
      img("boxplot.png"),
      caption("Figura 2. Distribuição dos tempos de execução"),
      p("Os intervalos do Merge Sort não se sobrepõem aos de nenhuma das versões do Quick Sort. Já os intervalos do Quick Sort recursivo e do iterativo se sobrepõem, o que impede uma conclusão por esse critério. Por isso, foi aplicada a ANOVA, que resultou em F = 138,71 e p = 2,9 × 10⁻³¹, indicando que ao menos uma média difere das demais. O teste de Tukey (Tabela 3) identifica quais pares diferem."),
      caption("Tabela 3. Teste de Tukey HSD (95% de confiança)"),
      tabela(["Par", "Diferença (s)", "IC 95% (s)", "p-valor", "Signif."], [
        ["QS Rec. x QS Iter.", "-0,0031", "[-0,0142; 0,0080]", "0,786", "Não"],
        ["QS Rec. x Merge", "-0,0689", "[-0,0799; -0,0578]", "< 0,001", "Sim"],
        ["QS Iter. x Merge", "-0,0658", "[-0,0769; -0,0547]", "< 0,001", "Sim"],
      ], [2400, 1400, 2200, 1200, 1000]),

      h("4. Discussão"),
      p("Com base nos experimentos, as duas versões do Quick Sort foram mais rápidas que o Merge Sort. O Quick Sort recursivo levou em média 0,140 s, contra 0,209 s do Merge Sort, uma diferença de cerca de 49%. Essa diferença foi confirmada tanto pela ausência de sobreposição dos intervalos de confiança quanto pelo teste de Tukey (p < 0,001).", { noIndent: true }),
      p("A vantagem do Quick Sort se explica pelo fato de ordenar no próprio vetor, apenas com trocas. O Merge Sort copia cada trecho para o vetor auxiliar antes de intercalar, o que, em Python, implica mais operações por elemento. A maior variabilidade do Merge Sort também está ligada a esse uso adicional de memória."),
      p("Entre as duas versões do Quick Sort, a recursiva teve média ligeiramente menor, mas a diferença de 3,1 ms não é estatisticamente significativa (p = 0,786; o intervalo da diferença contém zero). Isso era esperado, pois ambas executam o mesmo particionamento, e o custo de empilhar tuplas em uma lista é semelhante ao custo das chamadas recursivas em Python. A versão iterativa tem a vantagem prática de não depender do limite de recursão do interpretador, o que importa em entradas que provoquem partições desbalanceadas."),
      p("Os resultados valem para esta entrada aleatória e para Python. Em linguagens compiladas, a diferença absoluta seria menor, e em entradas já ordenadas ou com muitos valores repetidos o Quick Sort pode se aproximar do pior caso, o que não ocorre com o Merge Sort."),

      h("5. Conclusão"),
      p("Para um vetor aleatório de 100.000 inteiros, o Quick Sort, nas versões recursiva e iterativa, foi significativamente mais rápido que o Merge Sort, com 95% de confiança. As duas versões do Quick Sort não apresentaram diferença estatisticamente significativa entre si: a comparação de intervalos de confiança não foi suficiente para separá-las, e a ANOVA com teste de Tukey confirmou que a diferença observada se deve a variação aleatória. A escolha entre elas depende, portanto, de fatores práticos, como o limite de recursão, e não de desempenho.", { noIndent: true }),
    ],
  }],
});

Packer.toBuffer(doc).then((b) => fs.writeFileSync(path.join(__dirname, "relatorio.docx"), b));

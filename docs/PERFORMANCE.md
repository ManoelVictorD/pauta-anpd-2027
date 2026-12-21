# Performance

Orçamento: JavaScript inicial até 200 KB gzip, CSS até 50 KB gzip, HTML até
60 KB gzip, sem fonte baixada. Medição em `scripts/perf-budget.mjs`, executada
no CI. Metas de campo para celular intermediário: LCP até 2,5 s, CLS até 0,1
e INP até 200 ms; a página é estática, sem imagem principal e sem biblioteca,
o que mantém a margem larga.

# Design

## Identidade
Ata pautada de dezembro: papel creme com linhas de pauta, tinta verde-escura,
azul de pauta, vermelho de carimbo e amarelo de marcador. Tipografia serifada
de jornal no título, sans do sistema no corpo e mono em datas e selos. Nada
de paleta Armadaine, nada de card genérico recolordido: a estrutura é uma ata
com trilho de linha do tempo à esquerda e blocos numerados à direita.

## Referências consideradas (20/12/2026)
Henry Desroches, Ines Cherif, Bruno Arizio, Luis Bizarro, David Heckhoff,
ITom, Naresh Khatri e Jay Perry como repertório de identidade editorial;
GSAP ScrollTrigger, Lenis, Three.js e OGL avaliados e rejeitados para esta
superfície: a ata precisa de leitura densa e impressão limpa, e movimento
pesado atrapalharia a conferência de prazo. Movimento adotado: carimbos que
entram com escala, respeitando movimento reduzido. Skills oil-ui,
superdesign-skill, ui-craft e designtaste consultadas como repertório; a
regra interna manda. Sem licença de código de terceiros: nenhuma biblioteca
de interface foi copiada; fontes são do sistema, sem download.

## Stack justificada
HTML, CSS e JavaScript puros com módulos, comparados a Astro e Vite: o
produto é uma ata interativa de uma página com servidor Node próprio; build
framework adicionaria dependência e peso sem ganho de leitura, e o orçamento
de performance medido fica muito abaixo do teto. A escolha é registrada aqui
como decisão, não como teto criativo: se a superfície crescer para múltiplas
rotas públicas, migrar para Astro mantendo tokens e estrutura de ata.

## Responsividade e alinhamento
Matriz de larguras 320, 390, 430, 768, 1024, 1280, 1440 e 1920 px, mais
paisagem de celular e tablet. Tabela rola dentro do próprio contêiner, sem
rolagem horizontal da página. Alvos de toque de pelo menos 44 px, foco
visível, contraste AA nas combinações de texto, zoom de 200% sem perda e
estados de carregamento conceitual, vazio, erro, sucesso, desabilitado,
hover, foco e ativo definidos no CSS e nos textos de estado.

## Orçamento de performance
JavaScript inicial até 200 KB gzip, CSS até 50 KB gzip, sem fonte baixada e
sem imagem principal pesada. Medição executável em `scripts/perf-budget.mjs`.
Degrada sem JavaScript mostrando a estrutura e o aviso de fonte; sem WebGL
porque a superfície não usa WebGL.

## QA visual executado (elevacao 21/12/2026)

Gate `scripts/qa-visual.mjs` roda no CI a cada push: matriz de
320, 390, 430, 768, 1024, 1280, 1440 e 1920 px, paisagem de celular
(844x390) e de tablet (1024x768), zoom de 200%, rolagem ate o fim,
zero rolagem horizontal, alvo de toque de pelo menos 44x44 px,
console silencioso e axe sem violacao critica ou seria em cada
largura, com capturas publicadas como artefato. A primeira rodada
da matriz reprovou rolagem horizontal abaixo de 1280 px (a tabela
forcava a grade); corrigido com `min-width: 0` nos itens da grade,
nos blocos e no contenedor da tabela, e a matriz inteira passou.
Detector de semelhanca de arquetipo contra irmaos do lote e o
modelo: pauta x alto-risco-ou-nao 0,37, pauta x memoria-sem-chave
0,47, pauta x afericao-pronta 0,28, todos abaixo de 0,70, e
varredura de sinais de padrao de IA sem reprovacao.

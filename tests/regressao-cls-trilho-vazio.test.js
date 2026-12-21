// Regressao CLS 2026-12-21 (AUD-04): trilho vazio empurrava a ata.
// Erro real: #linha-tempo e #fonte-texto nasciam vazios e o main.js
// preenchia depois da primeira pintura, deslocando ata/nota-margem:
// CLS local 0,006 (1440), 0,207 (768), 0,188 (390). Correcao: linha
// do tempo e texto da fonte pre-renderizados no HTML com o mesmo
// conteudo que o main.js gera (replaceChildren identico).
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');

test('linha do tempo pre-renderizada com os cinco marcos', () => {
  assert.equal((html.match(/<li><time>/g) ?? []).length, 5);
  assert.ok(html.includes('<time>14/12/2026</time>'));
  assert.ok(html.includes('<time>2027-2028</time>'));
});

test('texto da fonte pre-renderizado', () => {
  assert.ok(html.includes('<p id="fonte-texto">ANPD (Autoridade Nacional'));
  assert.ok(html.includes('não inventa o que a fonte não diz.</p>'));
});

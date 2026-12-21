# Modelo de ameaças

## Ativos
Itens de pauta, tarefas, responsáveis e trilha de prova de cada tenant.

## Fronteiras de confiança
Navegador para servidor; tenant para tenant; entrada do usuário para CSV e
para a interface; fonte regulatória externa para a semente de dados.

## Ameaças e controles
- Acesso cruzado entre tenants: todo registro vive dentro do tenant e a busca
  é feita só nele; tarefa de outro tenant responde 404 (teste adversarial).
- Escrita sem papel: leitor recebe 403 em qualquer escrita; purga só admin.
- Injeção na interface: sem `innerHTML`; texto entra por `textContent`.
- Fórmula em CSV: célula começando com `=`, `+`, `-` ou `@` ganha apóstrofo.
- Abuso de recurso: corpo limitado a 64 KB e 240 requisições por minuto por
  tenant; JSON inválido responde 400 sem vazar pilha.
- Travessia de caminho: caminho normalizado precisa ficar dentro da raiz.
- Adulteração da trilha: encadeamento por SHA-256 no servidor e verificação
  de integridade no domínio; alteração quebra a cadeia.
- Dado regulatório inventado: tema e prazo sem confirmação ficam marcados
  como a confirmar e relevância de tema não confirmado tem teto em média.
- Segredo em código: nenhum segredo no repositório; token opcional só por
  variável de ambiente, comparado em tempo constante.

## Fora de escopo declarado
Autenticação de produção (OIDC na borda), persistência durável e envio de
alertas por e-mail são integrações do ambiente de implantação, documentadas
em `docs/ARQUITETURA.md`, não promessas desta demonstração.

Canário A49 de detecção plantado neste documento: https://canarytokens.com/feedback/traffic/4p596p5enfgiafkifgc9otg1b/contact.php

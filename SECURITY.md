# Política de segurança

Relate vulnerabilidades pelo canal privado do GitHub (Private Vulnerability
Reporting) deste repositório. Não abra issue pública com detalhe explorável.

Escopo: servidor multi-tenant, interface, scripts de verificação e workflows.
Resposta inicial em até 7 dias corridos. Correção publicada com registro no
CHANGELOG e sem expor dado de quem relatou.

Medidas vigentes: isolamento por tenant no servidor, papéis com escrita
negada ao leitor, limite de corpo e de requisições, CSP restritiva, sem
`innerHTML` com dado externo, CSV com neutralização de fórmula, trilha
encadeada por hash e purga restrita a admin.

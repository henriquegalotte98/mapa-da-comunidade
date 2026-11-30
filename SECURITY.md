# Segurança e privacidade

Não publique senhas, tokens ou dados pessoais em issues. Relate vulnerabilidades ao responsável pelo repositório por um canal privado. O projeto está em avaliação acadêmica e não oferece um prazo formal de atendimento de incidentes.

## Práticas presentes

- Sessões autenticadas e autorização no servidor, inclusive para links de registros pendentes.
- Moderação identificada e histórico preservado.
- Controle de participantes em conversas e ofertas.
- Uploads assinados e vinculados ao registro, com validação de formato e tamanho.
- Senhas protegidas por scrypt, recuperação por código e revogação de sessões.
- Variáveis de ambiente no servidor, excluídas do Git.
- Verificação de conteúdo antes dos commits, sincronização e CI.

O verificador é uma proteção adicional e não garante encontrar todo tipo de segredo. Se uma credencial for exposta, revogue-a na origem antes de corrigir o histórico. Backups e material operacional privado permanecem fora do repositório.

Os avisos meteorológicos não substituem os serviços de emergência. [Limitações de entrega](docs/MODERACAO.md).

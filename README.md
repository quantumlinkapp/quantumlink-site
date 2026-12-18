# QuantumLink Zero

Site responsivo QuantumLink, com identidade visual preta e dourada, logotipo fornecido pelo proprietário, links sociais editáveis e painel administrativo em `/admin`.

## O que está incluído

- Página inicial responsiva com seções Redes, Comunidade e Sobre.
- Logotipo original em `assets/quantumlink-logo.jpg`.
- Ícones vetoriais para YouTube, Instagram, TikTok, Twitch, Discord e WhatsApp.
- Painel `/admin` com login por e-mail/senha, edição de links e recuperação por e-mail.
- Funções Netlify para autenticação e conteúdo.
- Armazenamento de dados administrativos em repositório GitHub **privado**.
- Sem Supabase e sem login Google.

## Importante: configuração necessária antes de produção

O ZIP contém a implementação e o esqueleto funcional, mas não contém credenciais. Para ativar autenticação, recuperação e gravação, configure:

1. Crie um repositório GitHub **privado**, separado do repositório público do site, por exemplo `quantumlink-private-data`. Crie uma branch `main`.
2. Crie um Personal Access Token do GitHub com acesso somente a esse repositório privado e permissão `Contents: Read and write`.
3. Crie uma conta no serviço de envio de e-mail Resend, valide um domínio/remetente e gere uma API key. O serviço pode ter plano gratuito sujeito a limites e regras; confira as condições atuais antes de usar.
4. Publique este projeto no Netlify e configure as variáveis de ambiente abaixo em Site configuration → Environment variables. Depois, faça novo deploy.

### Variáveis de ambiente no Netlify

| Variável | Valor |
|---|---|
| `ADMIN_EMAIL` | Seu e-mail administrativo |
| `INITIAL_ADMIN_PASSWORD` | Senha inicial forte, com pelo menos 12 caracteres |
| `SESSION_SECRET` | Segredo aleatório longo (32 bytes ou mais) |
| `DATA_GITHUB_OWNER` | Seu usuário/organização GitHub |
| `DATA_GITHUB_REPO` | Nome do repositório privado de dados |
| `DATA_GITHUB_BRANCH` | `main` |
| `DATA_GITHUB_TOKEN` | Token com acesso apenas ao repositório privado |
| `RESEND_API_KEY` | API key do Resend |
| `RESET_FROM_EMAIL` | Remetente verificado, ex.: QuantumLink <admin@seudominio.com> |

**Primeiro acesso:** abra `/admin` e entre com `ADMIN_EMAIL` e `INITIAL_ADMIN_PASSWORD`. A primeira autenticação cria o registro administrativo no repositório privado. Após confirmar o primeiro login, remova `INITIAL_ADMIN_PASSWORD` das variáveis do Netlify e faça novo deploy. A senha passa a ser gerenciada pelo registro privado.

**Atenção:** o link de recuperação usa o endereço de produção do Netlify (`URL`). Configure o domínio/remetente no Resend antes de testar. O token expira em 30 minutos e é armazenado somente como hash.

## Publicação

1. Extraia o ZIP.
2. Envie os arquivos para um repositório GitHub público (o código do site).
3. No Netlify, importe esse repositório e mantenha o comando de build vazio; o diretório publicado é a raiz (`.`).
4. Configure as variáveis de ambiente listadas acima.
5. Faça deploy e teste a página inicial e `/admin`.

## Segurança e limites

- Nunca coloque tokens, senhas ou chaves no HTML, CSS ou JavaScript público.
- O repositório que guarda `quantumlink-data.json` e `quantumlink-content.json` deve permanecer privado.
- Use HTTPS (Netlify fornece HTTPS para domínios compatíveis).
- O sistema inclui cookie HttpOnly, Secure e SameSite=Strict, hash de senha com scrypt e link de recuperação de uso único com validade de 30 minutos.
- Para um site público com tráfego real, recomenda-se adicionar proteção contra tentativas automatizadas (rate limiting/WAF) e monitoramento. Esta versão não implementa um limitador distribuído de tentativas; não exponha o painel antes de concluir a configuração e os testes.
- Planos gratuitos têm limites e condições que podem mudar. Não há promessa de hospedagem ou envio de e-mail ilimitado e gratuito.

## Personalização

Os links e o texto da seção Sobre são editados no painel. O rodapé já contém “Site desenvolvido por Renato Silva” e não exibe link administrativo.

# Casa do Sertão — Controle de Vales e Adiantamentos

Aplicação interna em Português (Brasil). Inclui funcionários, vales com múltiplos itens, produtos e dinheiro, descontos por item, histórico filtrável, edição, exclusão confirmada e impressão A4 com logo.

## Acesso e dados

No Lovable, a persistência utiliza **Lovable Cloud** com Supabase Auth. Não há cadastro público nem perfis adicionais. O cadastro público foi desativado; somente usuários cadastrados manualmente entram. Não há e-mails, senhas ou listas de usuários no código.

Crie os dois usuários em **Mais → Usuários → Adicionar usuário → Criar novo usuário**. Defina o e-mail e a senha de cada um, sem adicioná-los ao repositório. Confira a opção **Desativar cadastro** nas configurações de autenticação. Ambos os usuários têm o mesmo acesso aos registros.

Para um projeto Supabase independente, crie os dois usuários em **Authentication → Users → Add user → Create new user** e desative **Allow new users to sign up** nas configurações de autenticação. Ative e-mail/senha. Aplique, em ordem, o SQL de `drizzle/migrations/0000_controle_vales.sql` e `0001_resumos_paginacao.sql` no SQL Editor desse projeto. Não use chaves administrativas no navegador.

As tabelas `funcionarios`, `vales` e `itens_vale` possuem RLS, permitindo operações somente ao papel `authenticated`. A função `salvar_vale` é uma transação: não deixa vales parcialmente salvos. Valores e descontos são arredondados por item em centavos; o total é a soma desses valores. Edições concorrentes são detectadas. Exclusão de funcionários com vales é impedida.

## Desenvolvimento

```sh
bun install
bun dev
bun test --maxWorkers=2
```

A configuração do Cloud é gerenciada pelo Lovable. A URL e a chave publicável são parâmetros públicos; a proteção dos registros depende das políticas RLS, não de esconder essa chave. Nunca exponha senhas, `service_role` ou chaves privadas.

## GitHub Pages

O projeto mantém TanStack Start para publicação no Lovable. Para GitHub Pages, há uma entrada Vite estática separada (`vite.pages.config.ts`, `pages/entry.tsx`) com `base: './'` e **TanStack hash history**. O HashRouter do React Router não é usado, pois substituir o roteador deste projeto quebraria a publicação no Lovable. As URLs estáticas ficam como `https://usuario.github.io/repositorio/#/vales` e suportam recarregamento.

1. Conecte o repositório público pelo Git do Lovable.
2. Em **Settings → Secrets and variables → Actions**, crie `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY` com a URL pública e a chave anon/publicável do projeto que contém as tabelas e os dois usuários. Nunca utilize `service_role`.
3. Em **Settings → Pages → Source**, escolha **GitHub Actions**.
4. O workflow `.github/workflows/deploy.yml` executa em pushes para `main` ou manualmente por **Actions → Publicar no GitHub Pages → Run workflow**. Se a branch principal tiver outro nome, ajuste `branches`.
5. O workflow valida as variáveis, roda os testes, gera `dist` e publica. A logo fornecida tem uma cópia de distribuição em `pages/casa-sertao.png`, incluída no pacote estático sem depender de acesso ao preview. No Lovable, a logo usa a referência CDN.
6. Em um Supabase independente, configure a URL do site na autenticação para o endereço do GitHub Pages. A autenticação por senha não depende de callback OAuth.

```sh
VITE_SUPABASE_URL=<url-publica> VITE_SUPABASE_ANON_KEY=<chave-publicavel> bun run build:pages
```

Não há credenciais de usuário no código. Quando as variáveis faltam, a tela mostra somente uma orientação técnica de configuração, sem acessar os dados. Os secrets definidos no GitHub têm precedência sobre a configuração local.

## Impressão e PDF

Abra **Resumo geral**, selecione funcionário, período e status e clique em **Imprimir / Salvar em PDF**. Na janela do navegador, escolha **Salvar como PDF**, papel A4 e desative cabeçalhos/rodapés do navegador. A folha apresenta todos os itens, percentuais, valores brutos, descontos, valores líquidos, totais por vale e por funcionário e o consolidado geral. Menus e botões ficam ocultos. Também é possível imprimir um vale pelo painel de detalhes.

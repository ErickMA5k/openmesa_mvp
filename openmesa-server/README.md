# API OpenMesa

O app Expo (nativo e web) comunica-se somente com esta API NestJS. A API conecta
ao Oracle Autonomous Database em modo Thin por meio da wallet. Nunca coloque a
wallet ou as credenciais do banco no Expo, em bucket público ou em variável
`EXPO_PUBLIC_*`.

Uma credencial Oracle apareceu em texto puro no antigo `connectServer.js`. O
arquivo foi removido, mas trate essa senha como exposta: rotacione-a no ADB
antes de implantar e atualize o segredo `DATABASE_PASSWORD` da VM.

## Preparar o banco

1. No Autonomous Database, crie um schema proprietário para as tabelas (ex.:
   `OPENMESA_OWNER`) e um usuário de runtime separado (ex.: `OPENMESA_APP`).
   Conceda ao owner os privilégios necessários para criar tabelas. Ao usuário
   de runtime conceda `CREATE SESSION` e somente `SELECT`, `INSERT`, `UPDATE` e
   `DELETE` nas quatro tabelas da aplicação.
2. Baixe a wallet do banco e coloque-a em diretório privado na VM OCI. Restrinja
   proprietário e permissões à conta do serviço NestJS. Configure a ACL/endpoint
   de rede do ADB para aceitar a conexão TLS de saída da VM.
3. Confira se o schema proprietário já tem `RESTAURANTES`, `USUARIOS`, `FICHAS`
   e `PEDIDOS_CONVENIO`. Se não tiver, conecte como o owner, revise e execute
   [`database/setup.sql`](./database/setup.sql). Não execute os comandos
   `CREATE TABLE` sobre tabelas existentes: compare primeiro colunas e
   constraints com as entidades em `src/`. O script inclui os quatro IDs de
   restaurantes usados atualmente. Para uma tabela `FICHAS` existente sem
   `LOCAL`, revise e execute [`database/upgrade-existing.sql`](./database/upgrade-existing.sql)
   como owner, apenas depois de confirmar que a coluna não existe.
4. Conceda os privilégios de runtime usando
   [`database/grant-runtime.sql`](./database/grant-runtime.sql), substituindo
   `OPENMESA_OWNER` e `OPENMESA_APP` pelos nomes escolhidos. Execute como owner
   ou administrador do banco.
5. `DATABASE_SCHEMA` deve ser o nome do schema proprietário das tabelas. O
   padrão `ADMIN` é apenas para instalações existentes; use o owner dedicado
   em uma nova implantação. A sincronização automática do TypeORM continua
   desabilitada.

## Ambiente do servidor

Use o gerenciador de ambiente/segredos da VM, não o controle de versão. O arquivo
`.env.example` lista os nomes sem valores:

```text
DATABASE_USER=<usuário de runtime, ex. OPENMESA_APP>
DATABASE_PASSWORD=<senha do usuário de runtime>
DATABASE_SCHEMA=<schema owner, ex. OPENMESA_OWNER>
ORACLE_CONNECT_STRING=<alias da wallet, por exemplo openmesadb_medium>
ORACLE_WALLET_LOCATION=<diretório privado da wallet na VM>
ORACLE_WALLET_PASSWORD=<senha da wallet, se configurada>
AUTH_TOKEN_SECRET=<segredo aleatório de pelo menos 32 bytes>
INITIAL_ADMIN_USERNAME=<primeiro admin, somente enquanto USUARIOS estiver vazia>
INITIAL_ADMIN_PASSWORD=<primeira senha de admin, pelo menos 12 caracteres>
CORS_ORIGINS=<origens HTTPS exatas do app web, separadas por vírgula>
PORT=3000
```

`INITIAL_ADMIN_USERNAME` e `INITIAL_ADMIN_PASSWORD` só são lidos para criar o
primeiro usuário quando `USUARIOS` estiver vazia. Remova-os do ambiente depois
que o administrador for criado. As senhas de usuários são armazenadas como
hashes scrypt. Dados antigos do AsyncStorage não são apagados nem importados
automaticamente; faça backup e revise uma migração antes de depender somente do
banco.

## App Expo e implantação

`EXPO_PUBLIC_API_URL` pertence ao ambiente de build do Expo (não ao servidor),
por exemplo `https://api.seudominio.gov.br`. O mesmo build Expo atende mobile e
web; os dispositivos precisam alcançar essa URL HTTPS.

- Backend local: `npm run start:dev`
- Build de produção: `npm run build`, depois `npm run start:prod`
- Coloque a API NestJS atrás de HTTPS na VM OCI. Exponha somente o proxy HTTPS e
  permita que a VM alcance o listener TLS do Autonomous Database usando a wallet.
- Em produção, configure `CORS_ORIGINS` com as origens exatas da versão web.
  Clientes nativos não dependem de CORS.

Todas as rotas exigem bearer token, exceto `GET /` e `POST /auth/login`.
Gerenciamento de usuários e decisões de pedidos são restritos ao administrador;
a API aplica também o filtro de restaurante. O 19c da VM e o bucket não fazem
parte do caminho de conexão com o Autonomous Database.

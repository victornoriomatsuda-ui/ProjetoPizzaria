<img width="1918" height="916" alt="Sem título2" src="https://github.com/user-attachments/assets/ea99d7c9-f321-4c42-886e-20232c63f264" /><img width="1917" height="913" alt="Sem título" src="https://github.com/user-attachments/assets/9a737fcc-0e5b-4e0e-9a89-25b0cbb65b40" />

# Pizzaria

Aplicação full stack para gerenciamento operacional de uma pizzaria, composta por uma API em Node.js, um painel administrativo web e um aplicativo móvel.

O projeto permite cadastrar usuários, autenticar acessos, organizar categorias e produtos, acompanhar pedidos em produção e finalizar pedidos. Ele foi desenvolvido para uso de equipes administrativas e operadores da pizzaria, com permissões baseadas em perfis de usuário.

**Tecnologias principais:** Node.js, TypeScript, Express, Prisma, PostgreSQL, Next.js, React, Tailwind CSS, React Native, Expo, Cloudinary e JWT.

## Funcionalidades

### Backend

- Cadastro e autenticação de usuários.
- Login com token JWT.
- Consulta do usuário autenticado.
- Perfis `STAFF` e `ADMIN`.
- Rotas administrativas protegidas para categorias e produtos.
- Cadastro e listagem de categorias.
- Cadastro, listagem e exclusão de produtos.
- Upload de imagens de produtos para o Cloudinary.
- Upload limitado a JPG/JPEG/PNG com tamanho máximo de 5 MB.
- Criação e exclusão de pedidos.
- Adição e remoção de itens em pedidos.
- Listagem e detalhamento de pedidos.
- Envio de pedidos para a produção.
- Finalização de pedidos.
- Pagamentos online com Mercado Pago Checkout Pro e atualização do status por webhook.
- Validação de dados recebidos com Zod.

### Frontend

- Login e cadastro de usuários.
- Armazenamento do token em cookie HTTP-only.
- Redirecionamento de usuários não autenticados.
- Restrição do painel administrativo a usuários com perfil `ADMIN`.
- Painel de pedidos em produção.
- Atualização manual da lista de pedidos.
- Visualização dos pagamentos pendentes, agrupados por mesa.
- Geração de links do Mercado Pago para todos os pedidos pendentes de uma mesa.
- Resumo do total em aberto e atualização dos dados manualmente.
- Visualização detalhada de um pedido e cálculo do total.
- Finalização de pedidos pelo painel.
- Cadastro de categorias.
- Cadastro de produtos com nome, preço, descrição, categoria e imagem.
- Exclusão de produtos.
- Interface responsiva construída com componentes reutilizáveis.

### Mobile

- Login e manutenção da sessão.
- Navegação por arquivo com Expo Router.
- Consulta de categorias e produtos.
- Criação e acompanhamento de pedidos.
- Adição e remoção de itens.
- Finalização de pedidos.
- Chat com a equipe via Socket.IO.
- Interface construída com React Native e componentes reutilizáveis.

## Tecnologias utilizadas

| Tecnologia | Responsabilidade no projeto |
| --- | --- |
| [Node.js](https://nodejs.org/) | Ambiente de execução da API. |
| [TypeScript](https://www.typescriptlang.org/) | Tipagem estática no backend e frontend. |
| [Express](https://expressjs.com/) | Servidor HTTP e definição das rotas da API. |
| [Prisma](https://www.prisma.io/) | Modelagem do banco, migrations e acesso aos dados PostgreSQL. |
| [PostgreSQL](https://www.postgresql.org/) | Banco de dados relacional da aplicação. |
| [Zod](https://zod.dev/) | Validação dos corpos e parâmetros das requisições da API. |
| [JWT](https://jwt.io/) | Autenticação baseada em token. |
| [bcryptjs](https://github.com/dcodeIO/bcrypt.js) | Hash e validação de senhas. |
| [Cloudinary](https://cloudinary.com/) | Hospedagem das imagens enviadas para produtos. |
| [Mercado Pago](https://www.mercadopago.com.br/developers/pt/docs) | Checkout Pro e confirmação de pagamentos por webhook. |
| [Next.js](https://nextjs.org/) | Framework React usado pelo frontend. |
| [React](https://react.dev/) | Construção da interface e componentes interativos. |
| [Tailwind CSS](https://tailwindcss.com/) | Estilização da interface. |
| [shadcn/ui](https://ui.shadcn.com/) | Base de componentes reutilizáveis da interface. |
| [Lucide React](https://lucide.dev/) | Ícones utilizados no painel. |
| [Expo](https://expo.dev/) | Plataforma e ferramentas para o aplicativo móvel React Native. |
| [React Native](https://reactnative.dev/) | Construção da interface móvel. |
| [Socket.IO](https://socket.io/) | Comunicação em tempo real no chat da equipe. |

## Pré-requisitos

- Node.js e npm.
- PostgreSQL acessível por uma URL de conexão.
- Conta Cloudinary para o cadastro de imagens de produtos.
- Conta Mercado Pago para configurar pagamentos.
- Git, caso o projeto seja obtido por clonagem.

Versões mínimas específicas do Node.js não estão declaradas no projeto. Não há arquivos de gerenciamento de versão como `.nvmrc` ou `.node-version`.

## Instalação

### 1. Clonar o repositório

```bash
git clone <URL_DO_REPOSITORIO>
cd pizzaria
```

Substitua `<URL_DO_REPOSITORIO>` pela URL real do repositório.

### 2. Instalar as dependências

```bash
cd backend
npm install

cd ../frontend
npm install
```

Como existem arquivos `package-lock.json` em ambos os diretórios, `npm ci` também pode ser utilizado após uma clonagem limpa.

### 3. Configurar o backend

Entre em `backend` e crie o arquivo `.env` a partir do exemplo:

```bash
cd backend
copy .env.example .env
```

O comando acima é destinado ao Windows. Em sistemas Unix, use `cp .env.example .env`.

Configure as seguintes variáveis:

```dotenv
PORT=3333
DATABASE_URL="postgres://user:pass@host:5432/db?schema=public"
JWT_SECRET="seu-segredo-jwt"
CLOUDINARY_CLOUD_NAME="seu-cloud-name"
CLOUDINARY_API_KEY="sua-api-key"
CLOUDINARY_API_SECRET="sua-api-secret"
MERCADOPAGO_ACCESS_TOKEN="seu-access-token"
MERCADOPAGO_WEBHOOK_SECRET="sua-assinatura-secreta"
API_PUBLIC_URL="https://seu-dominio-ou-tunel"
```

- `PORT`: porta HTTP da API. O valor de exemplo é `3333`.
- `DATABASE_URL`: URL de conexão PostgreSQL usada pelo Prisma.
- `JWT_SECRET`: chave usada para assinar e validar tokens JWT.
- `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY` e `CLOUDINARY_API_SECRET`: credenciais do Cloudinary usadas no upload das imagens.
- `MERCADOPAGO_ACCESS_TOKEN`: credencial privada usada somente pelo backend.
- `MERCADOPAGO_WEBHOOK_SECRET`: assinatura secreta gerada na configuração de Webhooks da aplicação Mercado Pago.
- `API_PUBLIC_URL`: origem HTTPS pública desta API, necessária para o Mercado Pago enviar notificações. Em desenvolvimento, use um túnel HTTPS (por exemplo, ngrok) para expor a API local. Não use `localhost` nem `api.mercadopago.com`.

#### Configurar a aplicação Mercado Pago

1. Acesse [Suas integrações](https://www.mercadopago.com.br/developers/panel/app) e crie uma aplicação para a pizzaria.
2. Na aplicação, use **Checkout Pro** e copie o Access Token de teste para `MERCADOPAGO_ACCESS_TOKEN` no backend. Não exponha esse token no app web ou mobile.
3. Configure Webhooks para o evento **Payments** (`payment`) e copie a assinatura secreta para `MERCADOPAGO_WEBHOOK_SECRET`.
4. Disponibilize a API em uma URL HTTPS pública e configure `API_PUBLIC_URL` com essa origem (por exemplo, `https://<seu-tunel>`). O backend envia ao Mercado Pago a URL `/webhooks/mercadopago`; não use `https://api.mercadopago.com`.
5. Teste com credenciais e compradores de teste. Antes de produção, troque pelo Access Token de produção e configure a URL pública definitiva e as notificações de produção.

O banco deve estar disponível antes da inicialização da API. As migrations existentes podem ser aplicadas a partir da pasta `backend`:

```bash
npx prisma migrate dev
```

### 4. Configurar o frontend

Entre em `frontend` e crie o arquivo `.env` a partir do exemplo:

```bash
cd frontend
copy .env.example .env
```

Em sistemas Unix, use `cp .env.example .env`.

```dotenv
NEXT_PUBLIC_API_URL="http://localhost:3333"
API_URL="http://localhost:3333"
```

Ambas as variáveis apontam para a API local no exemplo. O cliente HTTP utiliza `NEXT_PUBLIC_API_URL`.

### 5. Configurar o aplicativo mobile

Entre em `mobile` e configure a URL da API em um arquivo `.env`:

```dotenv
EXPO_PUBLIC_API_URL="http://localhost:3333"
```

Em um dispositivo físico, substitua `localhost` pelo endereço IP da máquina na rede local. A variável é validada pelo arquivo `mobile/config/api.config.ts` e não pode ficar vazia.

Instale as dependências:

```bash
cd ../mobile
npm install
```

## Executando localmente

Inicie o backend em um terminal:

```bash
cd backend
npm run dev
```

A API será iniciada em `http://localhost:3333` quando a variável `PORT` não estiver alterada.

Em outro terminal, inicie o frontend:

```bash
cd frontend
npm run dev
```

Abra `http://localhost:3000` no navegador. A raiz da aplicação redireciona para a tela de login.

Em outro terminal, inicie o aplicativo Expo:

```bash
cd mobile
npm start
```

Use o Expo Go, um emulador ou um simulador e mantenha o backend acessível pela URL configurada em `EXPO_PUBLIC_API_URL`.

## Como usar

### Cadastro e acesso

1. Acesse `http://localhost:3000/register`.
2. Informe nome, e-mail e senha.
3. A senha deve ter pelo menos 6 caracteres.
4. Entre em `http://localhost:3000/login` e autentique-se.
5. Usuários com perfil `ADMIN` têm acesso às rotas do painel em `/dashboard`.

O backend retorna um token após o login. O frontend salva esse token em um cookie HTTP-only com validade configurada no código de 30 dias.

### Cadastro de categorias

No painel administrativo, abra **Categorias** e informe o nome da categoria. Somente usuários autenticados com perfil `ADMIN` podem criar categorias.

### Cadastro de produtos

Em **Produtos**, informe:

- nome;
- preço;
- descrição;
- categoria;
- imagem JPG, JPEG ou PNG de até 5 MB.

O preço enviado pelo frontend é convertido em centavos antes da requisição.

### Gestão de pedidos

No painel principal, o sistema lista pedidos com `draft=false` e `status=false`, ou seja, pedidos enviados que ainda estão em produção.

Ao abrir os detalhes de um pedido, é possível consultar seus itens e o total calculado. O botão **Finalizar pedido** altera o campo `status` para `true`.

## Endpoints da API

Todas as rotas protegidas exigem o cabeçalho:

```http
Authorization: Bearer <token>
```

| Método | Rota | Autenticação | Finalidade |
| --- | --- | --- | --- |
| `POST` | `/users` | Não | Cadastrar usuário |
| `POST` | `/session` | Não | Autenticar e retornar token |
| `GET` | `/me` | JWT | Detalhar usuário autenticado |
| `GET` | `/category` | JWT | Listar categorias |
| `POST` | `/category` | JWT + ADMIN | Criar categoria |
| `GET` | `/category/product?category_id=<id>` | JWT | Listar produtos de uma categoria |
| `GET` | `/products` | JWT | Listar produtos |
| `POST` | `/product` | JWT + ADMIN | Criar produto com upload |
| `DELETE` | `/product?product_id=<id>` | JWT + ADMIN | Excluir produto |
| `POST` | `/order` | JWT | Criar pedido |
| `DELETE` | `/order` | JWT | Excluir pedido |
| `GET` | `/orders?draft=false` | JWT | Listar pedidos |
| `GET` | `/order/detail?order_id=<id>` | JWT | Detalhar pedido |
| `POST` | `/order/add` | JWT | Adicionar item ao pedido |
| `DELETE` | `/order/remove` | JWT | Remover item do pedido |
| `PUT` | `/order/send` | JWT | Enviar pedido |
| `PUT` | `/order/finish` | JWT | Finalizar pedido |
| `POST` | `/order/checkout` | JWT | Criar/reutilizar checkout Mercado Pago |
| `POST` | `/webhooks/mercadopago` | Mercado Pago | Receber atualizações de pagamento assinadas |

Para criar o checkout, envie o pedido à produção (`PUT /order/send`) e depois chame `POST /order/checkout` com o JWT. A API aceita tanto `order_id` para um pedido único quanto `order_ids` para vários pedidos associados à mesma mesa. O backend calcula o total usando os preços persistidos e retorna `checkout_url`; redirecione o cliente para essa URL. O status confirmado pelo webhook fica disponível em `GET /order/detail` como `paymentStatus` e `paymentMethod`. O endpoint de webhook valida a assinatura e consulta o pagamento na API Mercado Pago antes de atualizar os pedidos.

Exemplo de requisição:

```http
POST /order/checkout
Authorization: Bearer <token>
Content-Type: application/json

{"order_ids":["<order_id_1>","<order_id_2>"]}
```

O cliente deve abrir `checkout_url` no navegador. Não considere o retorno visual do checkout como confirmação de pagamento: a confirmação confiável é o `paymentStatus` atualizado pelo webhook.

### Exemplos

Criar um usuário:

```bash
curl -X POST http://localhost:3333/users \
  -H "Content-Type: application/json" \
  -d "{\"name\":\"Administrador\",\"email\":\"admin@example.com\",\"password\":\"senha123\"}"
```

Autenticar:

```bash
curl -X POST http://localhost:3333/session \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"admin@example.com\",\"password\":\"senha123\"}"
```

Exemplo de corpo retornado pelo login:

```json
{
  "id": "uuid",
  "name": "Administrador",
  "email": "admin@example.com",
  "role": "ADMIN",
  "token": "jwt"
}
```

Criar um pedido:

```bash
curl -X POST http://localhost:3333/order \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <token>" \
  -d "{\"table\":12}"
```

Adicionar um item:

```bash
curl -X POST http://localhost:3333/order/add \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <token>" \
  -d "{\"order_id\":\"<order_id>\",\"product_id\":\"<product_id>\",\"amount\":2}"
```

Criar um produto com imagem:

```bash
curl -X POST http://localhost:3333/product \
  -H "Authorization: Bearer <token>" \
  -F "name=Calabresa" \
  -F "price=4500" \
  -F "description=Pizza de calabresa" \
  -F "category_id=<category_id>" \
  -F "file=@calabresa.jpg"
```

## Scripts disponíveis

### Backend

| Comando | Finalidade |
| --- | --- |
| `npm run dev` | Inicia o servidor em modo watch com `tsx watch src/server.ts`. |
| `npx prisma migrate dev` | Aplica o fluxo de desenvolvimento das migrations Prisma. |
| `npx prisma migrate deploy` | Aplica migrations já existentes em um ambiente não interativo. |
| `npm test` | Executa os testes de chat com `node:test` por meio do `tsx`. |

Não há scripts de build ou start de produção configurados no backend.

### Frontend

| Comando | Finalidade |
| --- | --- |
| `npm run dev` | Inicia o servidor de desenvolvimento Next.js. |
| `npm run build` | Gera o build de produção. |
| `npm run start` | Inicia a aplicação Next.js usando o build produzido. |

### Mobile

| Comando | Finalidade |
| --- | --- |
| `npm start` | Inicia o servidor de desenvolvimento do Expo. |
| `npm run android` | Abre o aplicativo em um emulador Android configurado. |
| `npm run ios` | Abre o aplicativo em um simulador iOS configurado. |
| `npm run web` | Executa a interface móvel no navegador. |
| `npm run lint` | Executa o lint configurado pelo Expo. |

## Estrutura do projeto

```text
pizzaria/
├── backend/
│   ├── prisma/
│   │   ├── migrations/
│   │   └── schema.prisma
│   ├── src/
│   │   ├── @types/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middlewares/
│   │   ├── prisma/
│   │   ├── schemas/
│   │   ├── services/
│   │   ├── generated/
│   │   ├── routes.ts
│   │   └── server.ts
│   ├── .env.example
│   ├── package.json
│   └── tsconfig.json
├── frontend/
    ├── src/
    │   ├── actions/
    │   ├── app/
    │   ├── components/
    │   └── lib/
    ├── public/
    ├── .env.example
    ├── package.json
    └── tsconfig.json
└── mobile/
    ├── src/
    │   ├── app/
    │   ├── constants/
    │   ├── hooks/
    │   └── global.css
    ├── components/
    ├── config/
    ├── contexts/
    ├── services/
    ├── types/
    ├── utils/
    ├── assets/
    ├── app.json
    ├── package.json
    └── tsconfig.json
```

### Backend

- `prisma/schema.prisma`: modelos `User`, `Category`, `Product`, `Order` e `item`, além do enum `Role`.
- `prisma/migrations`: migration SQL versionada do banco.
- `src/routes.ts`: registro de todas as rotas HTTP.
- `src/controllers`: recebe a requisição e coordena o fluxo da operação.
- `src/services`: implementa as regras de negócio e consultas ao Prisma.
- `src/schemas`: validação Zod dos dados de entrada.
- `src/middlewares`: autenticação JWT, autorização administrativa e validação.
- `src/config`: configuração de upload em memória e do Cloudinary.
- `src/generated/prisma`: cliente Prisma gerado.

### Frontend

- `src/app`: páginas e layouts do App Router do Next.js.
- `src/actions`: server actions para autenticação, categorias e produtos.
- `src/components/dashboard`: componentes do painel de pedidos, categorias e produtos.
- `src/components/forms`: formulários de login e cadastro.
- `src/components/ui`: componentes reutilizáveis de interface.
- `src/lib/api.ts`: cliente HTTP usado pelo frontend.
- `src/lib/auth.ts`: obtenção, gravação e remoção do token via cookies.
- `src/lib/types.ts`: tipos compartilhados das entidades.

### Mobile

- `src/app`: telas e rotas gerenciadas pelo Expo Router.
- `src/constants` e `src/hooks`: tema, aparência e hooks reutilizáveis.
- `components`: controles de interface usados pelas telas.
- `contexts/authContext.tsx`: estado e contexto de autenticação.
- `config/api.config.ts`: leitura e validação de `EXPO_PUBLIC_API_URL`.
- `services/api.ts`: cliente HTTP utilizado pelo aplicativo.
- `utils/chat.ts` e `utils/format.ts`: utilitários de chat e formatação.


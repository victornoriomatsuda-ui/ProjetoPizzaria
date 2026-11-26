# Endpoints da API

Base da API: `http://localhost:3333`, com a porta configurada pela variável `PORT`.

Não existe prefixo global como `/api`. Todas as rotas usam JSON, exceto `POST /product`, que usa `multipart/form-data`.

## Autenticação

Rotas protegidas exigem o header:

```http
Authorization: Bearer <token>
```

Rotas administrativas exigem que o usuário autenticado tenha `role = ADMIN`.

## POST /users

Cria um usuário.

**Acesso:** Público

**Middleware:** `validateSchema(createUserSchema)`

**Body JSON:**

```json
{
  "name": "Nome",
  "email": "usuario@exemplo.com",
  "password": "123456"
}
```

- `name`: string.
- `email`: email válido.
- `password`: string com pelo menos 6 caracteres.

**Resposta 200:**

```json
{
  "id": "uuid",
  "name": "Nome",
  "email": "usuario@exemplo.com",
  "role": "STAFF",
  "createdAt": "2026-11-20T13:00:00.000Z"
}
```

**Erros:**

- `400` com erro de validação se os dados forem inválidos.
- `400` com `{"error":"Este email já está sendo usado"}` se o email já existir.

## POST /session

Autentica um usuário.

**Acesso:** Público

**Middleware:** `validateSchema(authUserSchema)`

**Body JSON:**

```json
{
  "email": "usuario@exemplo.com",
  "password": "123456"
}
```

- `email`: email válido.
- `password`: string obrigatória.

**Resposta 200:**

```json
{
  "id": "uuid",
  "name": "Nome",
  "email": "usuario@exemplo.com",
  "role": "STAFF",
  "token": "jwt"
}
```

O JWT expira em 30 dias e usa o ID do usuário como `sub`.

**Erros:**

- `400` com erro de validação se os dados forem inválidos.
- `400` com `{"error":"Email/senha obrigatório"}` para email inexistente ou senha incorreta.

## GET /me

Retorna os dados do usuário autenticado.

**Acesso:** Usuário autenticado

**Middleware:** `isAuthenticated`

**Header:** `Authorization: Bearer <token>`

**Resposta 200:**

```json
{
  "id": "uuid",
  "name": "Nome",
  "email": "usuario@exemplo.com",
  "role": "STAFF",
  "createdAt": "2026-11-20T13:00:00.000Z"
}
```

**Erros:**

- `401`, `{"error":"token não fornecido"}`, sem header.
- `401`, `{"error":"Token inválido"}`, com token inválido.
- `400`, `{"error":"Usuário não encontrado"}`, se o usuário não existir mais.

## GET /category

Lista todas as categorias.

**Acesso:** Usuário autenticado

**Middleware:** `isAuthenticated`

**Resposta 200:**

```json
[
  {
    "id": "uuid",
    "name": "Pizzas",
    "createdAt": "2026-11-20T13:00:00.000Z"
  }
]
```

As categorias são retornadas em ordem crescente de criação.

## POST /category

Cria uma categoria.

**Acesso:** Usuário autenticado com perfil `ADMIN`

**Middlewares:** `isAuthenticated`, `isAdmin`, `validateSchema(createCategorySchema)`

**Body JSON:**

```json
{
  "name": "Pizzas"
}
```

- `name`: string.

**Resposta 201:**

```json
{
  "id": "uuid",
  "name": "Pizzas",
  "createdAt": "2026-11-20T13:00:00.000Z"
}
```

**Erros:**

- `401`, `{"error":"Usuário sem permissão"}`, sem usuário autenticado ou sem perfil `ADMIN`.
- `400` com erro de validação se `name` não for uma string.
- `400`, `{"error":"Falha ao criar categoria"}`, em falha no banco.

## GET /category/product

Lista os produtos ativos de uma categoria.

**Acesso:** Usuário autenticado

**Middlewares:** `isAuthenticated`, `validateSchema(ListProductsByCategorySchema)`

**Query obrigatória:**

```http
GET /category/product?category_id=<uuid>
```

- `category_id`: string não vazia.

**Resposta 200:**

```json
[
  {
    "id": "uuid",
    "name": "Calabresa",
    "price": 4500,
    "description": "Calabresa com cebola",
    "banner": "https://res.cloudinary.com/.../image.jpg",
    "disabled": false,
    "category_id": "uuid",
    "createdAt": "2026-11-20T13:00:00.000Z"
  }
]
```

Retorna somente produtos ativos (`disabled=false`) em ordem crescente de criação.

**Erro:** `400` com estrutura padrão de validação se `category_id` estiver ausente ou vazio.

## POST /product

Cria um produto e envia sua imagem ao Cloudinary.

**Acesso:** Usuário autenticado com perfil `ADMIN`

**Middlewares:** `isAuthenticated`, `isAdmin`, `multer`, `validateSchema(CreateProductSchema)`

**Content-Type:** `multipart/form-data`

**Campos:**

| Campo | Tipo | Validação |
|---|---|---|
| `file` | Arquivo | Obrigatório; JPG, JPEG ou PNG; máximo 5 MB |
| `name` | Texto | String |
| `price` | Texto | Somente dígitos |
| `description` | Texto | String |
| `category_id` | Texto | String não vazia |

**Exemplo:**

```http
POST /product
Content-Type: multipart/form-data

file=<imagem>
name=Calabresa
price=4500
description=Calabresa com cebola
category_id=<uuid>
```

**Resposta 200:**

```json
{
  "id": "uuid",
  "name": "Calabresa",
  "price": 4500,
  "description": "Calabresa com cebola",
  "category_id": "uuid",
  "banner": "https://res.cloudinary.com/.../image.jpg",
  "createdAt": "2026-11-20T13:00:00.000Z"
}
```

**Erros:**

- `401`, `{"error":"Usuário sem permissão"}`, sem autenticação ou sem perfil `ADMIN`.
- `400`, `{"error":"A imagem do produto é obrigatória"}`, sem campo `file`.
- `400` com erro de validação para campos inválidos.
- `400`, `{"error":"Categoria não encontrada"}`, se a categoria não existir.
- `400`, `{"error":"Erro ao fazer upload da imagem"}`, em falha do Cloudinary.
- Erros de MIME ou tamanho do upload são tratados pelo middleware global.

## GET /products

Lista produtos por estado.

**Acesso:** Usuário autenticado

**Middlewares:** `isAuthenticated`, `validateSchema(ListProductsSchema)`

**Query opcional:**

```http
GET /products?disabled=false
GET /products?disabled=true
```

- Sem `disabled`, usa `false`.
- Somente `"true"` e `"false"` são aceitos.

**Resposta 200:**

```json
[
  {
    "id": "uuid",
    "name": "Calabresa",
    "price": 4500,
    "description": "Calabresa com cebola",
    "banner": "https://res.cloudinary.com/.../image.jpg",
    "disabled": false,
    "category_id": "uuid",
    "createdAt": "2026-11-20T13:00:00.000Z"
  }
]
```

Os produtos são ordenados por `createdAt` crescente.

**Erro:** `400` com erro de validação se `disabled` tiver outro valor.

## DELETE /product

Desabilita um produto. O registro não é removido do banco.

**Acesso:** Usuário autenticado com perfil `ADMIN`

**Middlewares:** `isAuthenticated`, `isAdmin`

**Query obrigatória:**

```http
DELETE /product?product_id=<uuid>
```

**Resposta 200:**

```json
{
  "message": "deletado com sucesso"
}
```

**Erros:**

- `401`, `{"error":"Usuário sem permissão"}`.
- `400`, `{"error":"Falha ao deletar o produto"}` em falha no banco ou ID inválido.

Essa rota não possui schema Zod para validar `product_id`.

## POST /order

Cria um pedido.

**Acesso:** Usuário autenticado

**Middlewares:** `isAuthenticated`, `validateSchema(CreateOrderSchema)`

**Body JSON:**

```json
{
  "table": 1
}
```

- `table`: número inteiro positivo.

**Resposta 201:**

```json
{
  "id": "uuid",
  "table": 1,
  "status": false,
  "draft": true,
  "createdAt": "2026-11-20T13:00:00.000Z"
}
```

**Erro:** `400` com erro de validação se `table` não for inteiro positivo.

## DELETE /order

Exclui um pedido e, por cascata, seus itens.

**Acesso:** Usuário autenticado

**Middleware:** `isAuthenticated`

**Query obrigatória:**

```http
DELETE /order?order_id=<uuid>
```

**Resposta 200:** JSON vazio com status HTTP 200.

**Erros:**

- `400`, `{"error":"Pedido não encontrado"}`, se o pedido não existir.
- `400`, `{"error":"erro ao deletar uma order"}`, em outra falha.

Essa rota não exige perfil `ADMIN` nem valida `order_id` com Zod.

## GET /orders

Lista pedidos e seus itens.

**Acesso:** Usuário autenticado

**Middleware:** `isAuthenticated`

**Query opcional:**

```http
GET /orders?draft=true
GET /orders?draft=false
```

- `draft=true`: lista pedidos em rascunho.
- `draft=false`: lista pedidos enviados.
- Sem o parâmetro: usa `false`, seguindo a implementação atual.

**Resposta 200:**

```json
[
  {
    "id": "uuid",
    "table": 1,
    "draft": true,
    "status": false,
    "createdAt": "2026-11-20T13:00:00.000Z",
    "items": [
      {
        "id": "uuid",
        "amount": 2,
        "product": {
          "id": "uuid",
          "name": "Calabresa",
          "price": 4500,
          "description": "Calabresa com cebola",
          "banner": "https://res.cloudinary.com/.../image.jpg"
        }
      }
    ]
  }
]
```

Não há validação Zod do query param `draft`; qualquer valor diferente de `"true"` é tratado como `false`.

## GET /order/detail

Retorna o pedido completo com seus itens.

**Acesso:** Usuário autenticado

**Middleware:** `isAuthenticated`

**Query obrigatória:**

```http
GET /order/detail?order_id=<uuid>
```

**Resposta 200:**

```json
{
  "id": "uuid",
  "table": 1,
  "status": false,
  "draft": true,
  "createdAt": "2026-11-20T13:00:00.000Z",
  "updatedAt": "2026-11-20T13:10:00.000Z",
  "items": [
    {
      "id": "uuid",
      "amount": 2,
      "createdAt": "2026-11-20T13:05:00.000Z",
      "updatedAt": "2026-11-20T13:05:00.000Z",
      "product": {
        "id": "uuid",
        "name": "Calabresa",
        "price": 4500,
        "description": "Calabresa com cebola",
        "banner": "https://res.cloudinary.com/.../image.jpg"
      }
    }
  ]
}
```

**Erros:**

- `400`, `{"error":"Order não encontrada"}`, se o pedido não existir.

Não há schema Zod para validar `order_id`.

## POST /order/add

Adiciona um item a um pedido.

**Acesso:** Usuário autenticado

**Middlewares:** `isAuthenticated`, `validateSchema(addItemSchema)`

**Body JSON:**

```json
{
  "order_id": "uuid",
  "product_id": "uuid",
  "amount": 2
}
```

- `order_id`: string não vazia.
- `product_id`: string não vazia.
- `amount`: número inteiro positivo.

**Resposta 201:**

```json
{
  "id": "uuid",
  "amount": 2,
  "order_id": "uuid",
  "product_id": "uuid",
  "createdAt": "2026-11-20T13:05:00.000Z",
  "product": {
    "id": "uuid",
    "name": "Calabresa",
    "price": 4500,
    "description": "Calabresa com cebola",
    "banner": "https://res.cloudinary.com/.../image.jpg"
  }
}
```

**Erros:**

- `400` com erro de validação se os dados forem inválidos.
- `400`, `{"error":"Erro ao adicionar item"}`, se o pedido não existir, o produto não existir ou estiver desabilitado.

O service verifica que o pedido existe e que o produto existe com `disabled=false`.

## DELETE /order/remove

Remove um item de um pedido.

**Acesso:** Usuário autenticado

**Middlewares:** `isAuthenticated`, `validateSchema(removeItemSchema)`

**Body JSON:**

```json
{
  "item_id": "uuid",
  "order_id": "uuid"
}
```

- `item_id`: string não vazia.
- `order_id`: string não vazia.

**Resposta 200:**

```json
{
  "message": "Item removido com sucesso"
}
```

**Erros:**

- `400` com erro de validação se os IDs forem inválidos.
- `400`, `{"error":"Item não encontrado na order"}`, se o item não existir ou não pertencer ao pedido informado.

## PUT /order/send

Marca um pedido como enviado, mudando `draft=false`.

**Acesso:** Usuário autenticado

**Middlewares:** `isAuthenticated`, `validateSchema(sendOrderSchema)`

**Body JSON:**

```json
{
  "order_id": "uuid"
}
```

- `order_id`: string não vazia.

**Resposta 200:**

```json
{
  "id": "uuid",
  "table": 1,
  "draft": false,
  "status": false,
  "createdAt": "2026-11-20T13:00:00.000Z",
  "updatedAt": "2026-11-20T13:10:00.000Z"
}
```

**Erros:**

- `400` com erro de validação se `order_id` estiver ausente ou vazio.
- `400`, `{"error":"Pedido não encontrado"}`, se o pedido não existir.
- `400`, `{"error":"erro ao mandar uma order"}`, em outra falha.

## PUT /order/finish

Marca um pedido como finalizado, mudando `status=true`.

**Acesso:** Usuário autenticado

**Middlewares:** `isAuthenticated`, `validateSchema(sendOrderSchema)`

**Body JSON:**

```json
{
  "order_id": "uuid"
}
```

- `order_id`: string não vazia.

**Resposta 200:**

```json
{
  "id": "uuid",
  "table": 1,
  "draft": false,
  "status": true,
  "createdAt": "2026-11-20T13:00:00.000Z",
  "updatedAt": "2026-11-20T13:15:00.000Z"
}
```

**Erros:**

- `400` com erro de validação se `order_id` estiver ausente ou vazio.
- `400`, `{"error":"Pedido não encontrado"}`, se o pedido não existir.
- `400`, `{"error":"erro ao finalizar uma order"}`, em outra falha.

## Formato geral de erros

Erros Zod são respondidos pelo `validateSchema`:

```json
{
  "error": "erro de validação",
  "details": [
    {
      "message": "..."
    }
  ]
}
```

Erros lançados como instâncias de `Error` são tratados pelo middleware global:

```json
{
  "error": "Mensagem do erro"
}
```

Valores não tratados como `Error` retornam status `500`:

```json
{
  "error": "Internal server error"
}
```

# Account Category Marvee Module

## 📋 Visão Geral

O módulo `AccountCategoryMarvee` gerencia o relacionamento entre as categorias de conta internas (`AccountCategory`) e as categorias da API Marvee. Este módulo permite que:

- Uma categoria de conta interna seja associada a **múltiplas** categorias da Marvee
- Uma categoria Marvee seja associada a **apenas uma** categoria de conta por empresa

**Regra de Negócio**: Uma categoria Marvee só pode ser associada a uma categoria de conta por empresa, garantindo integridade e evitando conflitos na sincronização de dados.

## 🎯 Objetivo

Permitir que o frontend faça o gerenciamento completo (CRUD) das associações entre categorias internas e categorias da Marvee, facilitando a integração e sincronização de dados entre os dois sistemas.

## ⚠️ Regra de Negócio Importante

**Uma categoria Marvee só pode ser associada a uma categoria de conta por empresa.**

Esta regra garante a integridade dos dados e evita conflitos na sincronização. Se você tentar associar uma categoria Marvee que já está associada a outra categoria de conta na mesma empresa, o sistema retornará um erro `409 Conflict`.

## 📁 Estrutura do Módulo

```
src/account_category_marvee/
├── entities/
│   └── account-category-marvee.entity.ts    # Entidade do relacionamento
├── dto/
│   ├── create-account-category-marvee.dto.ts
│   └── update-account-category-marvee.dto.ts
├── account-category-marvee.controller.ts    # Rotas REST
├── account-category-marvee.service.ts        # Lógica de negócio
├── account-category-marvee.module.ts         # Configuração do módulo
└── README.md                                  # Esta documentação
```

## 🗄️ Entidade

### AccountCategoryMarvee

Tabela pivot que armazena as associações entre categorias internas e categorias da Marvee.

**Campos:**

- `id` (number) - Chave primária auto-incrementada
- `createdAt` (Date) - Data de criação
- `updatedAt` (Date) - Data de atualização
- `account_category_id` (number) - ID da categoria de conta interna
- `marvee_category_id` (number) - ID da categoria da Marvee

**Relacionamentos:**

- `ManyToOne` com `AccountCategory` (com `onDelete: CASCADE`)

**Índices:**

- Índice único composto: `(account_category_id, marvee_category_id)` - previne duplicatas
- Índice em `account_category_id` - otimiza buscas por categoria interna
- Índice em `marvee_category_id` - otimiza buscas por categoria Marvee

## 🔌 Endpoints da API

Todas as rotas são protegidas por:

- `AuthTokenGuard` - Requer autenticação JWT
- `CompanyAccessGuard` - Valida acesso à empresa
- `@UseCompany()` - Injeta contexto da empresa

### Base URL

```
/companies/:companyId/account-category-marvee
```

### 1. Criar Associação

**POST** `/companies/:companyId/account-category-marvee`

Cria uma nova associação entre uma categoria interna e uma categoria da Marvee.

**Request Body:**

```json
{
  "account_category_id": 1,
  "marvee_category_id": 123
}
```

**Validações:**

- `account_category_id` deve existir e pertencer à empresa
- Não permite duplicatas (mesma combinação já existe)
- **Uma categoria Marvee só pode ser associada a uma categoria de conta por empresa**
- Ambos os campos são obrigatórios e devem ser números inteiros

**Response:** `201 Created`

```json
{
  "id": 1,
  "account_category_id": 1,
  "marvee_category_id": 123,
  "createdAt": "2026-01-02T10:00:00.000Z",
  "updatedAt": "2026-01-02T10:00:00.000Z"
}
```

**Erros:**

- `404 Not Found` - Categoria de conta não encontrada
- `409 Conflict` - Associação já existe OU categoria Marvee já está associada a outra categoria de conta na mesma empresa

---

### 2. Listar Todas as Associações

**GET** `/companies/:companyId/account-category-marvee`

Lista todas as associações da empresa.

**Response:** `200 OK`

```json
[
  {
    "id": 1,
    "account_category_id": 1,
    "marvee_category_id": 123,
    "createdAt": "2026-01-02T10:00:00.000Z",
    "updatedAt": "2026-01-02T10:00:00.000Z"
  },
  {
    "id": 2,
    "account_category_id": 2,
    "marvee_category_id": 456,
    "createdAt": "2026-01-02T11:00:00.000Z",
    "updatedAt": "2026-01-02T11:00:00.000Z"
  }
]
```

---

### 3. Listar Associações por Categoria Interna

**GET** `/companies/:companyId/account-category-marvee/by-category/:accountCategoryId`

Lista todas as associações de uma categoria interna específica.

**Response:** `200 OK`

```json
[
  {
    "id": 1,
    "account_category_id": 1,
    "marvee_category_id": 123,
    "createdAt": "2026-01-02T10:00:00.000Z",
    "updatedAt": "2026-01-02T10:00:00.000Z"
  },
  {
    "id": 3,
    "account_category_id": 1,
    "marvee_category_id": 789,
    "createdAt": "2026-01-02T12:00:00.000Z",
    "updatedAt": "2026-01-02T12:00:00.000Z"
  }
]
```

---

### 4. Buscar Associação por ID

**GET** `/companies/:companyId/account-category-marvee/:id`

Busca uma associação específica por seu ID.

**Response:** `200 OK`

```json
{
  "id": 1,
  "account_category_id": 1,
  "marvee_category_id": 123,
  "createdAt": "2026-01-02T10:00:00.000Z",
  "updatedAt": "2026-01-02T10:00:00.000Z"
}
```

**Erros:**

- `404 Not Found` - Associação não encontrada

---

### 5. Atualizar Associação

**PUT** `/companies/:companyId/account-category-marvee/:id`

Atualiza uma associação existente.

**Request Body:**

```json
{
  "account_category_id": 2,
  "marvee_category_id": 456
}
```

**Validações:**

- Se atualizar `account_category_id`, deve pertencer à empresa
- Se atualizar `marvee_category_id`, não pode estar associada a outra categoria de conta na mesma empresa
- Não permite criar duplicatas
- Campos são opcionais (partial update)

**Response:** `200 OK`

```json
{
  "id": 1,
  "account_category_id": 2,
  "marvee_category_id": 456,
  "createdAt": "2026-01-02T10:00:00.000Z",
  "updatedAt": "2026-01-02T15:00:00.000Z"
}
```

**Erros:**

- `404 Not Found` - Associação ou categoria não encontrada
- `409 Conflict` - Nova associação já existe OU categoria Marvee já está associada a outra categoria de conta na mesma empresa

---

### 6. Remover Associação

**DELETE** `/companies/:companyId/account-category-marvee/:id`

Remove uma associação.

**Response:** `200 OK` (sem body)

**Erros:**

- `404 Not Found` - Associação não encontrada

---

## 🔧 Service Methods

### `create(companyId, createDto)`

Cria uma nova associação com validações de existência e duplicatas.

### `findAll(companyId, accountCategoryId?)`

Lista associações, opcionalmente filtradas por categoria interna.

### `findOne(companyId, id)`

Busca uma associação específica validando pertencimento à empresa.

### `update(companyId, id, updateDto)`

Atualiza uma associação com validações de integridade.

### `remove(companyId, id)`

Remove uma associação validando pertencimento à empresa.

## 🔗 Integração com Outros Módulos

### AccountCategoriesService

O método `findAll()` retorna categorias internas com o array `category_marvee` contendo todas as categorias da Marvee associadas:

```json
{
  "id": 1,
  "structure": "1.1.1",
  "description": "Categoria exemplo",
  "category_marvee": [
    {
      "id": 123,
      "name": "Categoria Marvee 1",
      "description": "Descrição",
      "category": "Tipo",
      "link_id": 1
    }
  ]
}
```

### CategoriesService (Marvee)

O método `findAll()` retorna categorias da Marvee com o array `account_categories` contendo todas as categorias internas associadas:

```json
{
  "id": 123,
  "name": "Categoria Marvee",
  "account_categories": [
    {
      "id": 1,
      "structure": "1.1.1",
      "description": "Categoria interna",
      "status": true,
      "level": "primary",
      "link_id": 1
    }
  ]
}
```

## 🛡️ Segurança

- Todas as rotas requerem autenticação JWT
- Validação de acesso à empresa em todas as operações
- Validação de pertencimento de categorias à empresa
- Prevenção de duplicatas através de índice único

## 📊 Banco de Dados

### Tabela: `account_category_marvee`

```sql
CREATE TABLE "account_category_marvee" (
  "id" SERIAL PRIMARY KEY,
  "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
  "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
  "account_category_id" integer NOT NULL,
  "marvee_category_id" integer NOT NULL,
  CONSTRAINT "FK_account_category_marvee_account_category"
    FOREIGN KEY ("account_category_id")
    REFERENCES "account_categories"("id")
    ON DELETE CASCADE
);

-- Índice único para prevenir duplicatas
CREATE UNIQUE INDEX "IDX_account_category_marvee_unique"
  ON "account_category_marvee" ("account_category_id", "marvee_category_id");
```

## 🚀 Exemplos de Uso

### Criar Associação

```bash
curl -X POST \
  http://localhost:3000/companies/1/account-category-marvee \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "account_category_id": 1,
    "marvee_category_id": 123
  }'
```

### Listar Associações de uma Categoria

```bash
curl -X GET \
  http://localhost:3000/companies/1/account-category-marvee/by-category/1 \
  -H "Authorization: Bearer <token>"
```

### Remover Associação

```bash
curl -X DELETE \
  http://localhost:3000/companies/1/account-category-marvee/1 \
  -H "Authorization: Bearer <token>"
```

## ⚠️ Observações Importantes

1. **Cascade Delete**: Quando uma categoria interna é excluída, todas as suas associações são automaticamente removidas (CASCADE).

2. **Duplicatas**: O sistema previne a criação de associações duplicadas através de um índice único no banco de dados.

3. **Validação de Empresa**: Todas as operações validam que as categorias pertencem à empresa especificada na URL.

4. **Regra de Unicidade Marvee**: **Uma categoria Marvee só pode ser associada a uma categoria de conta por empresa**. Esta regra é validada tanto na criação quanto na atualização de associações.

5. **Relacionamento**: Uma categoria interna pode ter múltiplas categorias da Marvee associadas, mas cada categoria Marvee só pode estar associada a uma categoria interna por empresa.

## 📝 Migration

A migration `1768000000000-CreateAccountCategoryMarveeAndRemoveOldColumn` foi criada para:

- Criar a tabela `account_category_marvee`
- Migrar dados existentes da coluna `category_marvee_id` (se houver)
- Remover a coluna antiga `category_marvee_id` da tabela `account_categories`

Execute a migration com:

```bash
npm run migration:run
```

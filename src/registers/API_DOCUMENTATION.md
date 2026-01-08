# 📋 Módulo de Cadastros (Registers)

## 📋 Visão Geral

Este módulo permite gerenciar cadastros do sistema, que representam páginas ou funcionalidades CRUD disponíveis. Cada cadastro pode ser do tipo `page` (página) ou `crud` (operação CRUD) e pode estar associado a um ícone e uma rota.

**Características principais:**
- Tipos de cadastro: `page` ou `crud`
- Associação com ícones através de relacionamento
- Código único e normalizado (maiúsculas)
- Rota opcional para navegação
- Ordenação customizável na listagem

---

## 🔐 Autenticação e Autorização

**Todas as rotas deste módulo requerem:**

1. **Autenticação JWT**: Token Bearer no header `Authorization`

**Headers obrigatórios:**
```
Authorization: Bearer <token_jwt>
Content-Type: application/json
```

---

## 🛣️ Endpoints

Base URL: `/cadastros`

---

### 1. Criar Cadastro

**POST** `/cadastros`

Cria um novo cadastro no sistema.

**Body (JSON):**
```json
{
  "name": "Lista de Usuários",
  "description": "Página para listar todos os usuários do sistema",
  "code": "USERS_LIST",
  "type": "page",
  "icon_id": 1,
  "route": "/users",
  "active": true
}
```

**Validações:**
- `name`: String obrigatória, máximo 255 caracteres
- `code`: String obrigatória, máximo 100 caracteres, único, será normalizado para maiúsculas
- `type`: Enum obrigatório - `page` ou `crud`
- `icon_id`: Número inteiro opcional - ID do ícone (deve existir na tabela `icons`)
- `route`: String opcional, máximo 255 caracteres - Rota para navegação
- `description`: String opcional - Descrição do cadastro
- `active`: Boolean opcional (padrão: `true`)

**Resposta de Sucesso (201):**
```json
{
  "id": 1,
  "name": "Lista de Usuários",
  "description": "Página para listar todos os usuários do sistema",
  "code": "USERS_LIST",
  "type": "page",
  "icon": null,
  "iconId": 1,
  "route": "/users",
  "active": true,
  "createdAt": "2024-01-15T10:30:00.000Z",
  "updatedAt": "2024-01-15T10:30:00.000Z",
  "iconEntity": {
    "id": 1,
    "name": "User",
    "variant": "Linear",
    "category": "user",
    "description": "Ícone User na variante Linear",
    "active": true
  }
}
```

**Erros possíveis:**
- `400 Bad Request`: Erro ao criar cadastro ou dados inválidos
- `401 Unauthorized`: Token inválido ou ausente
- `404 Not Found`: Ícone não encontrado
- `409 Conflict`: Código já existe no sistema
- `422 Unprocessable Entity`: Erros de validação nos campos

**Exemplo de erro de validação:**
```json
{
  "statusCode": 422,
  "message": [
    "O campo name é obrigatório",
    "O campo type é obrigatório",
    "O campo type deve ser um dos seguintes valores: page, crud"
  ],
  "error": "Unprocessable Entity"
}
```

---

### 2. Listar Cadastros

**GET** `/cadastros`

Retorna todos os cadastros do sistema com ordenação customizável.

**Query Parameters:**
- `orderBy` (string, opcional) - Campo para ordenação (padrão: `id`)
  - Campos permitidos: `id`, `name`, `code`, `type`, `active`, `createdAt`, `updatedAt`
- `orderDirection` (string, opcional) - Direção da ordenação (padrão: `ASC`)
  - Valores: `ASC` ou `DESC`

**Exemplos:**
```
GET /cadastros
GET /cadastros?orderBy=name&orderDirection=ASC
GET /cadastros?orderBy=createdAt&orderDirection=DESC
```

**Resposta de Sucesso (200):**
```json
[
  {
    "id": 1,
    "name": "Lista de Usuários",
    "description": "Página para listar todos os usuários do sistema",
    "code": "USERS_LIST",
    "type": "page",
    "icon": null,
    "iconId": 1,
    "route": "/users",
    "active": true,
    "createdAt": "2024-01-15T10:30:00.000Z",
    "updatedAt": "2024-01-15T10:30:00.000Z",
    "iconEntity": {
      "id": 1,
      "name": "User",
      "variant": "Linear",
      "category": "user",
      "active": true
    }
  },
  {
    "id": 2,
    "name": "Criar Usuário",
    "code": "USERS_CREATE",
    "type": "crud",
    "iconId": 2,
    "route": "/users/create",
    "active": true,
    "iconEntity": {
      "id": 2,
      "name": "Add",
      "variant": "Linear",
      "category": "action",
      "active": true
    }
  }
]
```

**Erros possíveis:**
- `401 Unauthorized`: Token inválido ou ausente
- `400 Bad Request`: Erro ao listar cadastros

---

### 3. Buscar Cadastro por ID

**GET** `/cadastros/:id`

Retorna um cadastro específico com seu relacionamento de ícone.

**Parâmetros de URL:**
- `id` (number, obrigatório) - ID do cadastro

**Resposta de Sucesso (200):**
```json
{
  "id": 1,
  "name": "Lista de Usuários",
  "description": "Página para listar todos os usuários do sistema",
  "code": "USERS_LIST",
  "type": "page",
  "icon": null,
  "iconId": 1,
  "route": "/users",
  "active": true,
  "createdAt": "2024-01-15T10:30:00.000Z",
  "updatedAt": "2024-01-15T10:30:00.000Z",
  "iconEntity": {
    "id": 1,
    "name": "User",
    "variant": "Linear",
    "category": "user",
    "description": "Ícone User na variante Linear",
    "active": true
  }
}
```

**Erros possíveis:**
- `401 Unauthorized`: Token inválido ou ausente
- `404 Not Found`: Cadastro não encontrado
- `400 Bad Request`: Erro ao buscar cadastro

---

### 4. Atualizar Cadastro

**PATCH** `/cadastros/:id`

Atualiza um cadastro existente. Todos os campos são opcionais (partial update).

**Parâmetros de URL:**
- `id` (number, obrigatório) - ID do cadastro

**Body (JSON) - Todos os campos são opcionais:**
```json
{
  "name": "Gerenciar Usuários",
  "description": "Nova descrição",
  "code": "USERS_MANAGE",
  "type": "crud",
  "icon_id": 3,
  "route": "/users/manage",
  "active": false
}
```

**Validações:**
- Se `code` estiver sendo alterado, deve ser único e será normalizado para maiúsculas
- Se `icon_id` estiver sendo alterado, o ícone deve existir

**Resposta de Sucesso (200):**
```json
{
  "id": 1,
  "name": "Gerenciar Usuários",
  "description": "Nova descrição",
  "code": "USERS_MANAGE",
  "type": "crud",
  "iconId": 3,
  "route": "/users/manage",
  "active": false,
  "createdAt": "2024-01-15T10:30:00.000Z",
  "updatedAt": "2024-01-15T11:45:00.000Z",
  "iconEntity": {
    "id": 3,
    "name": "Edit",
    "variant": "Linear",
    "category": "action",
    "active": true
  }
}
```

**Erros possíveis:**
- `400 Bad Request`: Dados inválidos
- `401 Unauthorized`: Token inválido ou ausente
- `404 Not Found`: Cadastro ou ícone não encontrado
- `409 Conflict`: Código já existe no sistema
- `422 Unprocessable Entity`: Erros de validação nos campos

---

### 5. Remover Cadastro

**DELETE** `/cadastros/:id`

Remove um cadastro do sistema.

**Parâmetros de URL:**
- `id` (number, obrigatório) - ID do cadastro

**Resposta de Sucesso (204):**
Sem conteúdo (No Content)

**Erros possíveis:**
- `401 Unauthorized`: Token inválido ou ausente
- `404 Not Found`: Cadastro não encontrado
- `400 Bad Request`: Erro ao excluir cadastro

---

## 📊 Estrutura de Dados

### Register

```typescript
interface Register {
  id: number;
  name: string;
  description?: string | null;
  code: string; // Único, normalizado para maiúsculas
  type: RegisterType; // 'page' ou 'crud'
  icon?: string | null; // Deprecated: usar iconEntity
  iconId?: number | null;
  route?: string | null; // Rota para navegação
  active: boolean;
  createdAt: Date;
  updatedAt: Date;
  iconEntity?: Icon | null; // Objeto completo do ícone
}

enum RegisterType {
  PAGE = 'page',
  CRUD = 'crud'
}
```

### CreateCadastroDto

```typescript
interface CreateCadastroDto {
  name: string;                    // Obrigatório
  description?: string | null;      // Opcional
  code: string;                     // Obrigatório, único, normalizado para maiúsculas
  type: RegisterType;              // Obrigatório - 'page' ou 'crud'
  icon_id?: number | null;          // Opcional - ID do ícone
  icon?: string | null;             // Deprecated: usar icon_id
  route?: string | null;            // Opcional - Rota para navegação
  active?: boolean;                 // Opcional (padrão: true)
}
```

### UpdateCadastroDto

Todos os campos são opcionais (partial update):

```typescript
interface UpdateCadastroDto {
  name?: string;
  description?: string | null;
  code?: string;
  type?: RegisterType;
  icon_id?: number | null;
  icon?: string | null; // Deprecated
  route?: string | null;
  active?: boolean;
}
```

### Icon (Retornado em iconEntity)

```typescript
interface Icon {
  id: number;
  name: string;
  variant: 'Linear' | 'Outline' | 'TwoTone' | 'Bulk' | 'Broken' | 'Bold';
  category?: string | null;
  description?: string | null;
  active: boolean;
  type: "lib" | "png"; // Tipo do ícone: "lib" (biblioteca) ou "png" (arquivo PNG)
  url?: string | null; // URL do arquivo PNG (presente apenas quando type === "png")
  createdAt: Date;
  updatedAt: Date;
}
```

**Nota sobre campos `type` e `url`:**
- `type`: Indica o tipo do ícone. Valores possíveis: `"lib"` (ícone de biblioteca padrão) ou `"png"` (ícone PNG customizado).
- `url`: URL relativa do arquivo PNG. Este campo está presente apenas quando `type === "png"`. Para obter a URL completa, concatene com a URL base da API: `{API_BASE_URL}{icon.url}`.

---

## 🔧 Exemplos de Uso

### Exemplo 1: Criar Cadastro do Tipo Page

```javascript
const response = await fetch('/cadastros', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    name: 'Lista de Usuários',
    description: 'Página para listar todos os usuários',
    code: 'USERS_LIST',
    type: 'page',
    icon_id: 1,
    route: '/users',
    active: true
  })
});

const register = await response.json();
```

### Exemplo 2: Criar Cadastro do Tipo CRUD

```javascript
const response = await fetch('/cadastros', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    name: 'Criar Usuário',
    description: 'Operação para criar novos usuários',
    code: 'USERS_CREATE',
    type: 'crud',
    icon_id: 2,
    route: '/users/create',
    active: true
  })
});

const register = await response.json();
```

### Exemplo 3: Listar Cadastros Ordenados por Nome

```javascript
const response = await fetch('/cadastros?orderBy=name&orderDirection=ASC', {
  method: 'GET',
  headers: {
    'Authorization': `Bearer ${token}`
  }
});

const registers = await response.json();
```

### Exemplo 4: Listar Cadastros Mais Recentes Primeiro

```javascript
const response = await fetch('/cadastros?orderBy=createdAt&orderDirection=DESC', {
  method: 'GET',
  headers: {
    'Authorization': `Bearer ${token}`
  }
});

const registers = await response.json();
```

### Exemplo 5: Buscar Cadastro Específico

```javascript
const registerId = 1;
const response = await fetch(`/cadastros/${registerId}`, {
  method: 'GET',
  headers: {
    'Authorization': `Bearer ${token}`
  }
});

const register = await response.json();
// Inclui iconEntity
```

### Exemplo 6: Atualizar Apenas o Nome

```javascript
const response = await fetch(`/cadastros/${registerId}`, {
  method: 'PATCH',
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    name: 'Novo Nome do Cadastro'
  })
});

const updatedRegister = await response.json();
```

### Exemplo 7: Atualizar Ícone

```javascript
const response = await fetch(`/cadastros/${registerId}`, {
  method: 'PATCH',
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    icon_id: 5 // Novo ID do ícone
  })
});

const updatedRegister = await response.json();
// iconEntity será atualizado automaticamente
```

### Exemplo 8: Desativar Cadastro

```javascript
const response = await fetch(`/cadastros/${registerId}`, {
  method: 'PATCH',
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    active: false
  })
});

const updatedRegister = await response.json();
```

### Exemplo 9: Remover Cadastro

```javascript
const response = await fetch(`/cadastros/${registerId}`, {
  method: 'DELETE',
  headers: {
    'Authorization': `Bearer ${token}`
  }
});

// Status 204 - No Content (sucesso)
```

---

## ⚠️ Observações Importantes

1. **Tipos de Cadastro**:
   - `page`: Representa uma página do sistema
   - `crud`: Representa uma operação CRUD (Create, Read, Update, Delete)

2. **Código Único**: 
   - O campo `code` deve ser único no sistema
   - É normalizado automaticamente para maiúsculas
   - Exemplos: `USERS_LIST`, `PROJECTS_CREATE`, `DASHBOARD`

3. **Ícones**:
   - Use `icon_id` para associar um ícone ao cadastro
   - O campo `icon` (string) está deprecated e será removido no futuro
   - O objeto completo do ícone é retornado em `iconEntity`

4. **Rota**:
   - Campo opcional para definir a rota de navegação
   - Útil para construir menus e navegação no frontend
   - Exemplos: `/users`, `/users/create`, `/dashboard`

5. **Ordenação**:
   - Campos permitidos para ordenação: `id`, `name`, `code`, `type`, `active`, `createdAt`, `updatedAt`
   - Direção: `ASC` (crescente) ou `DESC` (decrescente)
   - Padrão: `orderBy=id&orderDirection=ASC`

6. **Validação de Relacionamentos**:
   - Ao criar/atualizar com `icon_id`, o ícone deve existir
   - O sistema valida automaticamente a existência do ícone

---

## 🐛 Tratamento de Erros

### Erro 400 - Bad Request

```json
{
  "statusCode": 400,
  "message": "Erro ao criar cadastro: ...",
  "error": "Bad Request"
}
```

### Erro 404 - Not Found

```json
{
  "statusCode": 404,
  "message": "Cadastro com ID 1 não encontrado",
  "error": "Not Found"
}
```

### Erro 409 - Conflict

```json
{
  "statusCode": 409,
  "message": "Já existe um cadastro com o código USERS_LIST",
  "error": "Conflict"
}
```

### Erro 422 - Validation Error

```json
{
  "statusCode": 422,
  "message": [
    "O campo name é obrigatório",
    "O campo type é obrigatório",
    "O campo type deve ser um dos seguintes valores: page, crud"
  ],
  "error": "Unprocessable Entity"
}
```

---

## 📝 Fluxo Recomendado no Frontend

1. **Listar Cadastros**: Ao carregar a página, faça um GET para listar todos os cadastros
2. **Ordenação**: Use os query parameters `orderBy` e `orderDirection` para ordenar conforme necessário
3. **Criar Cadastro**: Valide o código antes de enviar (unicidade)
4. **Ícones**: Use a API de ícones (`/icons`) para buscar e selecionar ícones
5. **Editar Cadastro**: Use PATCH para atualizar apenas os campos necessários
6. **Filtros**: Filtre por `type` ou `active` no frontend após receber os dados
7. **Tratamento de Erros**: Sempre trate os erros 400, 401, 404, 409 e 422

---

## 🔗 Relacionamentos

- **Icon**: Relacionamento ManyToOne com a tabela `icons` (através de `iconId`)

---

## 📚 Referências

- Módulo relacionado: `icons` (buscar ícones disponíveis)
- Endpoint de ícones: `GET /icons` (listar ícones disponíveis)
- Filtros de ícones: `GET /icons?category=navigation&type=Linear&status=true`

---

## 💡 Dicas de Implementação

### React/Next.js

```tsx
// Exemplo de criação de cadastro
const createRegister = async (registerData: CreateCadastroDto) => {
  const response = await fetch('/cadastros', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(registerData)
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message);
  }

  return response.json();
};

// Exemplo de listagem com ordenação
const listRegisters = async (orderBy = 'name', orderDirection = 'ASC') => {
  const response = await fetch(
    `/cadastros?orderBy=${orderBy}&orderDirection=${orderDirection}`,
    {
      headers: { 'Authorization': `Bearer ${token}` }
    }
  );
  return response.json();
};
```

### Vue.js

```vue
<script setup>
import { ref } from 'vue';
import axios from 'axios';

const registers = ref([]);
const orderBy = ref('name');
const orderDirection = ref('ASC');

const loadRegisters = async () => {
  try {
    const response = await axios.get('/cadastros', {
      params: {
        orderBy: orderBy.value,
        orderDirection: orderDirection.value
      },
      headers: { 'Authorization': `Bearer ${token}` }
    });
    registers.value = response.data;
  } catch (error) {
    console.error('Erro ao carregar cadastros:', error);
  }
};

const createRegister = async (registerData) => {
  try {
    const response = await axios.post('/cadastros', registerData, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    return response.data;
  } catch (error) {
    if (error.response?.status === 409) {
      alert('Código já existe!');
    }
    throw error;
  }
};
</script>
```

---

**Última atualização**: Dezembro 2024


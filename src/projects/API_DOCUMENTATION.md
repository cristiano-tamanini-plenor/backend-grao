# 📁 Módulo de Projetos

## 📋 Visão Geral

Este módulo permite gerenciar projetos financeiros associados a empresas. Cada projeto pertence a uma empresa específica e pode ter receitas e despesas associadas.

Um projeto possui:
- Informações básicas (nome, descrição, datas)
- Status (ativo/inativo)
- Imagens (logomarca e banner)
- Centro de custo (integração com sistema terceiro)

---

## 🔐 Autenticação e Autorização

**Todas as rotas deste módulo requerem:**

1. **Autenticação JWT**: Token Bearer no header `Authorization`
2. **Acesso à Empresa**: O usuário autenticado deve estar associado à empresa (`companyId`) através do módulo `user_company`

**Headers obrigatórios:**
```
Authorization: Bearer <token_jwt>
Content-Type: multipart/form-data (para POST e PATCH)
```

---

## 🛣️ Endpoints

Base URL: `/companies/:companyId/projects`

Onde `:companyId` é o ID numérico da empresa.

---

### 1. Criar Projeto

**POST** `/companies/:companyId/projects`

Cria um novo projeto para a empresa.

**Parâmetros de URL:**
- `companyId` (number, obrigatório) - ID da empresa

**Body (FormData):**

| Campo | Tipo | Obrigatório | Descrição |
|-------|------|-------------|-----------|
| `nome` | string | ✅ Sim | Nome do projeto |
| `descricao_detalhada` | string | ❌ Não | Descrição completa do projeto |
| `data_inicial` | string (ISO date) | ✅ Sim | Data de início do projeto (formato: YYYY-MM-DD) |
| `data_final` | string (ISO date) | ❌ Não | Data de término do projeto (formato: YYYY-MM-DD) |
| `status` | boolean/string | ❌ Não | Status do projeto (padrão: `true`) |
| `centro_custo_id` | string | ❌ Não | ID do centro de custo do sistema terceiro |
| `logomarca` | File | ❌ Não | Arquivo de imagem da logomarca (JPEG, PNG ou GIF, máx. 5MB) |
| `imagem_banner` | File | ❌ Não | Arquivo de imagem do banner (JPEG, PNG ou GIF, máx. 5MB) |

**Validações:**
- `nome`: String obrigatória, máximo 255 caracteres
- `data_inicial`: Data válida no formato ISO (YYYY-MM-DD)
- `data_final`: Data válida no formato ISO (YYYY-MM-DD), deve ser posterior à data inicial
- `logomarca`: Arquivo de imagem (JPEG, PNG ou GIF), máximo 5MB
- `imagem_banner`: Arquivo de imagem (JPEG, PNG ou GIF), máximo 5MB

**Resposta de Sucesso (201):**
```json
{
  "id": 1,
  "company_id": 5,
  "nome": "Projeto Exemplo",
  "descricao_detalhada": "Descrição detalhada do projeto",
  "data_inicial": "2024-01-15",
  "data_final": "2024-12-31",
  "status": true,
  "logomarca_url": "/uploads/projects/project-logomarca-1234567890.jpg",
  "imagem_banner_url": "/uploads/projects/project-banner-1234567890.png",
  "centro_custo_id": "CC-001",
  "createdAt": "2024-01-15T10:30:00.000Z",
  "updatedAt": "2024-01-15T10:30:00.000Z"
}
```

**Erros possíveis:**
- `400 Bad Request`: Dados inválidos ou erro ao processar imagens
- `401 Unauthorized`: Token inválido ou ausente
- `403 Forbidden`: Usuário não tem acesso a esta empresa
- `422 Unprocessable Entity`: Erros de validação nos campos

---

### 2. Listar Projetos

**GET** `/companies/:companyId/projects`

Retorna todos os projetos da empresa, ordenados por data de criação (mais recentes primeiro).

**Parâmetros de URL:**
- `companyId` (number, obrigatório) - ID da empresa

**Resposta de Sucesso (200):**
```json
[
  {
    "id": 1,
    "company_id": 5,
    "nome": "Projeto Exemplo",
    "descricao_detalhada": "Descrição detalhada do projeto",
    "data_inicial": "2024-01-15",
    "data_final": "2024-12-31",
    "status": true,
    "logomarca_url": "/uploads/projects/project-logomarca-1234567890.jpg",
    "imagem_banner_url": "/uploads/projects/project-banner-1234567890.png",
    "centro_custo_id": "CC-001",
    "createdAt": "2024-01-15T10:30:00.000Z",
    "updatedAt": "2024-01-15T10:30:00.000Z"
  },
  {
    "id": 2,
    "company_id": 5,
    "nome": "Outro Projeto",
    ...
  }
]
```

**Erros possíveis:**
- `401 Unauthorized`: Token inválido ou ausente
- `403 Forbidden`: Usuário não tem acesso a esta empresa

---

### 3. Buscar Projeto por ID

**GET** `/companies/:companyId/projects/:id`

Retorna um projeto específico da empresa.

**Parâmetros de URL:**
- `companyId` (number, obrigatório) - ID da empresa
- `id` (number, obrigatório) - ID do projeto

**Resposta de Sucesso (200):**
```json
{
  "id": 1,
  "company_id": 5,
  "nome": "Projeto Exemplo",
  "descricao_detalhada": "Descrição detalhada do projeto",
  "data_inicial": "2024-01-15",
  "data_final": "2024-12-31",
  "status": true,
  "logomarca_url": "/uploads/projects/project-logomarca-1234567890.jpg",
  "imagem_banner_url": "/uploads/projects/project-banner-1234567890.png",
  "centro_custo_id": "CC-001",
  "createdAt": "2024-01-15T10:30:00.000Z",
  "updatedAt": "2024-01-15T10:30:00.000Z"
}
```

**Erros possíveis:**
- `401 Unauthorized`: Token inválido ou ausente
- `403 Forbidden`: Usuário não tem acesso a esta empresa
- `404 Not Found`: Projeto não encontrado para esta empresa

---

### 4. Atualizar Projeto

**PATCH** `/companies/:companyId/projects/:id`

Atualiza um projeto existente. Todos os campos são opcionais (partial update).

**Parâmetros de URL:**
- `companyId` (number, obrigatório) - ID da empresa
- `id` (number, obrigatório) - ID do projeto

**Body (FormData) - Todos os campos são opcionais:**

| Campo | Tipo | Descrição |
|-------|------|-----------|
| `nome` | string | Nome do projeto |
| `descricao_detalhada` | string | Descrição completa do projeto |
| `data_inicial` | string (ISO date) | Data de início do projeto |
| `data_final` | string (ISO date) | Data de término do projeto |
| `status` | boolean/string | Status do projeto |
| `centro_custo_id` | string | ID do centro de custo |
| `logomarca` | File | Nova imagem da logomarca (substitui a anterior) |
| `imagem_banner` | File | Nova imagem do banner (substitui a anterior) |

**Resposta de Sucesso (200):**
```json
{
  "success": true,
  "message": "Projeto atualizado com sucesso",
  "data": {
    "id": 1,
    "company_id": 5,
    "nome": "Projeto Atualizado",
    "descricao_detalhada": "Nova descrição",
    "data_inicial": "2024-01-15",
    "data_final": "2024-12-31",
    "status": true,
    "logomarca_url": "/uploads/projects/project-logomarca-1234567891.jpg",
    "imagem_banner_url": "/uploads/projects/project-banner-1234567891.png",
    "centro_custo_id": "CC-002",
    "createdAt": "2024-01-15T10:30:00.000Z",
    "updatedAt": "2024-01-15T11:45:00.000Z"
  }
}
```

**Erros possíveis:**
- `400 Bad Request`: Dados inválidos ou erro ao processar imagens
- `401 Unauthorized`: Token inválido ou ausente
- `403 Forbidden`: Usuário não tem acesso a esta empresa
- `404 Not Found`: Projeto não encontrado para esta empresa
- `422 Unprocessable Entity`: Erros de validação nos campos

---

### 5. Remover Projeto

**DELETE** `/companies/:companyId/projects/:id`

Remove um projeto da empresa. As imagens associadas também são removidas do servidor.

**Parâmetros de URL:**
- `companyId` (number, obrigatório) - ID da empresa
- `id` (number, obrigatório) - ID do projeto

**Resposta de Sucesso (200):**
```json
{
  "success": true,
  "message": "Projeto removido com sucesso"
}
```

**Erros possíveis:**
- `401 Unauthorized`: Token inválido ou ausente
- `403 Forbidden`: Usuário não tem acesso a esta empresa
- `404 Not Found`: Projeto não encontrado para esta empresa

---

## 📊 Estrutura de Dados

### Project

```typescript
interface Project {
  id: number;
  company_id: number;
  nome: string;
  descricao_detalhada?: string;
  data_inicial: string; // ISO date format (YYYY-MM-DD)
  data_final?: string; // ISO date format (YYYY-MM-DD)
  status: boolean;
  logomarca_url?: string; // URL pública da imagem
  imagem_banner_url?: string; // URL pública da imagem
  centro_custo_id?: string;
  createdAt: string; // ISO datetime
  updatedAt: string; // ISO datetime
  company?: Company; // Incluído quando usar relations
}
```

### CreateProjectDto

```typescript
interface CreateProjectDto {
  nome: string;                    // Obrigatório
  descricao_detalhada?: string;     // Opcional
  data_inicial: string;            // Obrigatório (YYYY-MM-DD)
  data_final?: string;             // Opcional (YYYY-MM-DD)
  status?: boolean;                 // Opcional (padrão: true)
  centro_custo_id?: string;        // Opcional
  logomarca?: File;                 // Opcional (JPEG, PNG, GIF, máx. 5MB)
  imagem_banner?: File;             // Opcional (JPEG, PNG, GIF, máx. 5MB)
}
```

### UpdateProjectDto

Todos os campos são opcionais (partial update):

```typescript
interface UpdateProjectDto {
  nome?: string;
  descricao_detalhada?: string;
  data_inicial?: string;
  data_final?: string;
  status?: boolean;
  centro_custo_id?: string;
  logomarca?: File;
  imagem_banner?: File;
}
```

---

## 🔧 Exemplos de Uso

### Exemplo 1: Criar Projeto com FormData (JavaScript/Fetch)

```javascript
const formData = new FormData();
formData.append('nome', 'Projeto Exemplo');
formData.append('descricao_detalhada', 'Descrição detalhada do projeto');
formData.append('data_inicial', '2024-01-15');
formData.append('data_final', '2024-12-31');
formData.append('status', 'true');
formData.append('centro_custo_id', 'CC-001');

// Adicionar arquivos de imagem (opcional)
const logomarcaFile = document.querySelector('#logomarca').files[0];
if (logomarcaFile) {
  formData.append('logomarca', logomarcaFile);
}

const bannerFile = document.querySelector('#banner').files[0];
if (bannerFile) {
  formData.append('imagem_banner', bannerFile);
}

const response = await fetch(`/companies/${companyId}/projects`, {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${token}`
    // NÃO incluir Content-Type - o browser define automaticamente com boundary
  },
  body: formData
});

const project = await response.json();
```

### Exemplo 2: Criar Projeto com Axios

```javascript
import axios from 'axios';

const formData = new FormData();
formData.append('nome', 'Projeto Exemplo');
formData.append('data_inicial', '2024-01-15');
formData.append('data_final', '2024-12-31');
formData.append('status', 'true');

if (logomarcaFile) {
  formData.append('logomarca', logomarcaFile);
}

if (bannerFile) {
  formData.append('imagem_banner', bannerFile);
}

const response = await axios.post(
  `/companies/${companyId}/projects`,
  formData,
  {
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'multipart/form-data'
    }
  }
);

const project = response.data;
```

### Exemplo 3: Listar Projetos

```javascript
const response = await fetch(`/companies/${companyId}/projects`, {
  method: 'GET',
  headers: {
    'Authorization': `Bearer ${token}`
  }
});

const projects = await response.json();
```

### Exemplo 4: Buscar Projeto Específico

```javascript
const projectId = 1;
const response = await fetch(`/companies/${companyId}/projects/${projectId}`, {
  method: 'GET',
  headers: {
    'Authorization': `Bearer ${token}`
  }
});

const project = await response.json();
```

### Exemplo 5: Atualizar Apenas o Nome

```javascript
const formData = new FormData();
formData.append('nome', 'Novo Nome do Projeto');

const response = await fetch(`/companies/${companyId}/projects/${projectId}`, {
  method: 'PATCH',
  headers: {
    'Authorization': `Bearer ${token}`
  },
  body: formData
});

const result = await response.json();
```

### Exemplo 6: Atualizar Apenas a Logomarca

```javascript
const formData = new FormData();
const newLogomarcaFile = document.querySelector('#newLogomarca').files[0];
formData.append('logomarca', newLogomarcaFile);

const response = await fetch(`/companies/${companyId}/projects/${projectId}`, {
  method: 'PATCH',
  headers: {
    'Authorization': `Bearer ${token}`
  },
  body: formData
});

const result = await response.json();
// A imagem antiga será automaticamente removida do servidor
```

### Exemplo 7: Remover Projeto

```javascript
const response = await fetch(`/companies/${companyId}/projects/${projectId}`, {
  method: 'DELETE',
  headers: {
    'Authorization': `Bearer ${token}`
  }
});

const result = await response.json();
// { success: true, message: "Projeto removido com sucesso" }
```

---

## 📸 Upload de Imagens

### Requisitos das Imagens

- **Tipos aceitos**: JPEG, PNG, GIF
- **Tamanho máximo**: 5MB por arquivo
- **Nomes dos campos no FormData**: 
  - `logomarca` para a logomarca
  - `imagem_banner` para o banner

### URLs das Imagens

As imagens são salvas em `public/uploads/projects/` e as URLs retornadas são relativas:

```
/uploads/projects/project-logomarca-1234567890.jpg
/uploads/projects/project-banner-1234567890.png
```

Para acessar a imagem completa, use a URL base da API:

```
https://api.exemplo.com/uploads/projects/project-logomarca-1234567890.jpg
```

### Comportamento ao Atualizar

- Se você enviar uma nova imagem, a imagem antiga será **automaticamente removida** do servidor
- Se não enviar a imagem no PATCH, a imagem atual será mantida
- Para remover uma imagem, você precisaria atualizar o projeto sem enviar o arquivo (mas isso não remove a imagem existente - seria necessário uma rota específica ou atualizar com null)

---

## ⚠️ Observações Importantes

1. **Tenant por Empresa**: Todos os projetos são isolados por empresa. Um usuário só pode acessar projetos da empresa à qual tem acesso.

2. **Validação de Acesso**: Todas as rotas verificam automaticamente se o usuário autenticado tem acesso à empresa através do módulo `user_company`.

3. **Formato de Data**: As datas devem ser enviadas no formato ISO (YYYY-MM-DD), por exemplo: `"2024-01-15"`.

4. **Status Boolean**: O campo `status` pode ser enviado como:
   - Boolean: `true` ou `false`
   - String: `"true"` ou `"false"` (será convertido automaticamente)

5. **Remoção de Imagens**: Ao remover um projeto, as imagens associadas são automaticamente deletadas do servidor.

6. **Ordem de Listagem**: Os projetos são listados por data de criação, do mais recente para o mais antigo.

---

## 🐛 Tratamento de Erros

### Erro 400 - Bad Request

```json
{
  "statusCode": 400,
  "message": "Tipo de arquivo não suportado. Tipos aceitos: image/jpeg, image/png, image/gif",
  "error": "Bad Request"
}
```

### Erro 401 - Unauthorized

```json
{
  "statusCode": 401,
  "message": "Não autorizado!",
  "error": "Unauthorized"
}
```

### Erro 403 - Forbidden

```json
{
  "statusCode": 403,
  "message": "Você não tem acesso a esta empresa",
  "error": "Forbidden"
}
```

### Erro 404 - Not Found

```json
{
  "statusCode": 404,
  "message": "Projeto com ID 1 não encontrado para esta empresa",
  "error": "Not Found"
}
```

### Erro 422 - Validation Error

```json
{
  "statusCode": 422,
  "message": [
    "O nome do projeto é obrigatório",
    "A data inicial é obrigatória",
    "A data inicial deve ser uma data válida"
  ],
  "error": "Unprocessable Entity"
}
```

---

## 📝 Fluxo Recomendado no Frontend

1. **Listar Projetos**: Ao carregar a página, faça um GET para listar todos os projetos da empresa
2. **Criar Projeto**: Use FormData para enviar todos os dados, incluindo arquivos de imagem
3. **Editar Projeto**: Use PATCH com FormData, enviando apenas os campos que deseja atualizar
4. **Upload de Imagens**: Sempre valide o tipo e tamanho do arquivo antes de enviar
5. **Tratamento de Erros**: Sempre trate os erros 400, 401, 403, 404 e 422
6. **Feedback ao Usuário**: Informe claramente quando o projeto foi criado/atualizado/removido
7. **Loading States**: Mostre estados de carregamento durante uploads de imagens

---

## 🔗 Relacionamentos

- **Company**: Relacionamento ManyToOne com a tabela `companies`
- **Isolamento**: Cada projeto pertence a uma única empresa e só pode ser acessado por usuários com acesso a essa empresa

---

## 📚 Referências

- Módulo relacionado: `user_company` (validação de acesso)
- Módulo relacionado: `companies` (entidade relacionada)
- Base URL da API: Configurada no ambiente do frontend

---

## 💡 Dicas de Implementação

### React/Next.js

```tsx
// Exemplo com React Hook Form e FormData
const { register, handleSubmit } = useForm();

const onSubmit = async (data) => {
  const formData = new FormData();
  formData.append('nome', data.nome);
  formData.append('data_inicial', data.data_inicial);
  
  if (data.logomarca?.[0]) {
    formData.append('logomarca', data.logomarca[0]);
  }
  
  const response = await fetch(`/companies/${companyId}/projects`, {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${token}` },
    body: formData
  });
};
```

### Vue.js

```vue
<script setup>
const formData = new FormData();

const submitProject = async () => {
  formData.append('nome', projectForm.nome);
  formData.append('data_inicial', projectForm.data_inicial);
  
  if (logomarcaFile.value) {
    formData.append('logomarca', logomarcaFile.value);
  }
  
  await axios.post(`/companies/${companyId}/projects`, formData, {
    headers: { 'Authorization': `Bearer ${token}` }
  });
};
</script>
```

---

**Última atualização**: Janeiro 2024


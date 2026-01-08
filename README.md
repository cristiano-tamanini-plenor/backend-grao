# 🧱 TSA Backend

Backend da aplicação **TSA (Franquia TSA)**, desenvolvido em [NestJS](https://nestjs.com/) com [TypeORM](https://typeorm.io/) e banco de dados PostgreSQL.

---

## 🧰 Tecnologias Utilizadas

- 🚀 **NestJS** - Framework Node.js progressivo
- 🛠️ **TypeORM** - ORM para TypeScript/JavaScript
- 🐘 **PostgreSQL** - Banco de dados relacional
- 🔐 **JWT** - Autenticação e autorização
- 🔒 **bcrypt** - Hash de senhas
- 📤 **Multer** - Upload de arquivos
- ⚙️ **TypeScript** - Linguagem de programação
- 🐳 **Docker** - Containerização
- 📧 **Mailpit** - Servidor de email para desenvolvimento
- 🔴 **Redis** - Cache e sessões

---

## ⚙️ Configuração Inicial

### 1. 📥 Clone o projeto

```bash
git clone <url>
cd tsa-backend
```

### 2. 📦 Instale as dependências

```bash
npm install
```

### 3. 📝 Configure o arquivo `.env`

Crie um arquivo `.env` na raiz do projeto com as seguintes variáveis:

```env
# Servidor
BACKEND_PORT=6969
NODE_ENV=development

# Banco de Dados
BACKEND_DATABASE_HOST=localhost
BACKEND_DATABASE_PORT=5432
BACKEND_DATABASE_USERNAME=postgres
BACKEND_DATABASE_PASSWORD=senha
BACKEND_DATABASE_DATABASE=tsa_db

# JWT
JWT_SECRET_KEY=seu_secret_key_aqui
JWT_TOKEN_AUDIENCE=tsa-backend
JWT_TOKEN_ISSUER=tsa-backend
JWT_TTL=3600
JWT_REFRESH_TTL=86400

# PgAdmin (Desenvolvimento)
PGADMIN_EMAIL=admin@tsa.com
PGADMIN_PASSWORD=admin
PGADMIN_PORT=5050
```

---

## ▶️ Rodando o Projeto

### 👨‍💻 Desenvolvimento

O projeto utiliza Docker Compose para desenvolvimento. Para iniciar:

```bash
npm run start:dev
```

Este comando irá:
- Subir o container do PostgreSQL
- Subir o container do servidor NestJS
- Subir o PgAdmin (gerenciador de banco de dados)
- Subir o Mailpit (servidor de email)
- Subir o Redis

Para limpar e reiniciar do zero:

```bash
npm run restart-clean:dev
```

Para parar e remover volumes:

```bash
npm run clear:dev
```

### 🚀 Produção

```bash
npm run build
npm run start:prod
```

---

## 🗂️ Estrutura de Diretórios

```
src/
├── analysts/              # Módulo de analistas
│   ├── dto/              # Data Transfer Objects
│   ├── entities/         # Entidades TypeORM
│   ├── analysts.controller.ts
│   ├── analysts.service.ts
│   └── analysts.module.ts
├── auth/                  # Módulo de autenticação
│   ├── config/           # Configurações JWT
│   ├── dto/              # DTOs de autenticação
│   ├── guards/           # Guards de autenticação e autorização
│   ├── hashing/          # Serviços de hash (bcrypt)
│   ├── params/           # Parâmetros customizados
│   └── ...
├── common/                # Recursos compartilhados
│   ├── decorators/       # Decorators customizados
│   ├── enums/            # Enums compartilhados
│   └── middlewares/      # Middlewares globais
├── customers/             # Módulo de clientes
│   ├── dto/
│   ├── entities/
│   └── ...
├── user_profiles/         # Módulo de perfis de usuário
│   ├── dto/
│   ├── entities/
│   └── ...
├── users/                 # Módulo de usuários
│   ├── dto/
│   ├── entities/
│   ├── services/         # Serviços auxiliares (ex: avatar)
│   └── ...
├── migrations/            # Migrations do TypeORM
├── data-source.ts         # Configuração do TypeORM CLI
├── app.module.ts          # Módulo raiz
└── main.ts                # Arquivo de entrada
```

---

## 🔄 Migrations com TypeORM

Este projeto **não utiliza** `synchronize: true`. Toda modificação de schema é controlada por migrations versionadas.

### ➕ Criar uma nova migration

A partir das entidades modificadas:

```bash
npm run migration:generate -- src/migrations/NomeDescritivo
```

**Exemplo:**
```bash
npm run migration:generate -- src/migrations/CreateUserTable
```

### 🚀 Executar migrations pendentes

```bash
npm run migration:run
```

### 🔁 Reverter a última migration

```bash
npm run typeorm migration:revert -- -d ./src/data-source.ts
```

---

## 📊 Módulos do Sistema

### 🔐 Auth (Autenticação)
- Login e geração de tokens JWT
- Refresh token
- Guards de autenticação e autorização
- Hash de senhas com bcrypt

### 👥 Users (Usuários)
- CRUD de usuários
- Upload de avatars
- Gerenciamento de perfis
- Tipos de usuário: owner, admin, developer, guest

### 🏢 Customers (Clientes)
- CRUD de clientes
- Relacionamento com analistas
- Upload de avatars
- Integração com sistema Marvee (guid_marvee)

### 👨‍💼 Analysts (Analistas)
- CRUD de analistas
- Relacionamento com clientes
- Gerenciamento de setores e funções

### 📋 User Profiles (Perfis de Usuário)
- Gerenciamento de perfis de usuário

---

## 🐳 Docker

### Desenvolvimento

O ambiente de desenvolvimento inclui:
- **PostgreSQL 17.2** - Banco de dados
- **PgAdmin** - Interface web para gerenciar o banco
- **Mailpit** - Servidor de email para testes
- **Redis** - Cache e sessões

### Produção

O ambiente de produção inclui:
- **PostgreSQL 16.3** - Banco de dados
- **Mailpit** - Servidor de email
- **Redis** - Cache e sessões

---

## 🔒 Segurança

- ✅ Validação de dados com `class-validator`
- ✅ Transformação de dados com `class-transformer`
- ✅ Autenticação JWT
- ✅ Hash de senhas com bcrypt
- ✅ Guards de rota para autorização
- ✅ CORS configurado
- ✅ Rate limiting (Throttler)

---

## 📌 Boas Práticas

- ❌ **Não usar** `synchronize: true` em produção
- ✅ Nomear arquivos de entidade como `*.entity.ts`
- ✅ Rodar migrations localmente antes de subir alterações
- ✅ Garantir que migrations fiquem em `src/migrations/` durante o desenvolvimento
- ✅ Em produção, usar `dist/migrations/*.js` no data-source.ts
- ✅ Usar DTOs para validação de entrada
- ✅ Seguir a estrutura de módulos do NestJS
- ✅ Commits descritivos e objetivos

---

## 🧪 Testes

O projeto está configurado com Jest para testes. Para executar:

```bash
npm test
```

---

## 🤝 Contribuição

1. Crie um branch a partir de `main`
2. Faça commits descritivos e objetivos
3. Sempre execute/teste migrations localmente antes de subir
4. Submeta um Pull Request com uma descrição clara da mudança

---

## 📄 Licença

Este projeto é privado e licenciado apenas para uso interno da equipe TSA.

---

## 🔗 Links Úteis

- [Documentação NestJS](https://docs.nestjs.com/)
- [Documentação TypeORM](https://typeorm.io/)
- [Documentação PostgreSQL](https://www.postgresql.org/docs/)

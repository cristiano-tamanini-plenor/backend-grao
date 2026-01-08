# 📧 API de Sincronização de Emails (IMAP)

## 📋 Visão Geral

A API de sincronização permite buscar emails diretamente do servidor IMAP e salvá-los no banco de dados do sistema. A sincronização é **incremental** - apenas emails novos são baixados, evitando duplicatas e otimizando o processo.

---

## 🔐 Autenticação e Autorização

**Requisitos:**

- Token JWT válido no header `Authorization`
- Usuário deve ter acesso à empresa (`companyId`)
- Empresa deve ter configuração de email ativa com credenciais IMAP

**Headers obrigatórios:**

```
Authorization: Bearer <token_jwt>
Content-Type: application/json
```

---

## 🛣️ Endpoint

### Sincronizar Emails

**POST** `/companies/:companyId/emails/sync`

Sincroniza emails do servidor IMAP para o banco de dados.

**Parâmetros de URL:**

- `companyId` (number, obrigatório) - ID da empresa

**Body:** Nenhum (endpoint não requer body)

**Exemplo de Requisição:**

```bash
POST /companies/1/emails/sync
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

---

## ⚙️ Como Funciona

### Fluxo de Sincronização

1. **Validação da Configuração**
   - Verifica se a empresa tem configuração de email ativa
   - Valida se `imap_host` e `imap_port` estão configurados

2. **Busca do Último UID**
   - Encontra o último `remote_uid` salvo no banco para esta conta
   - Se não houver emails anteriores, começa do UID 0

3. **Conexão IMAP**
   - Conecta ao servidor IMAP usando as credenciais configuradas
   - Abre a caixa de entrada (INBOX)

4. **Busca Incremental**
   - Busca apenas emails com UID maior que o último salvo
   - Evita re-download de emails já sincronizados

5. **Processamento e Salvamento**
   - Para cada email encontrado:
     - Verifica duplicação (segurança extra)
     - Parseia o conteúdo do email
     - Extrai informações (remetente, destinatários, assunto, corpo, etc.)
     - Gera snippet (resumo de 150 caracteres)
     - Salva no banco de dados

6. **Fechamento**
   - Fecha a conexão IMAP
   - Retorna resultado da sincronização

---

## 📤 Respostas

### Sucesso - Emails Sincronizados

**Status:** `200 OK`

**Resposta:**

```json
{
  "success": true,
  "count": 5
}
```

**Campos:**

- `success` (boolean): Indica sucesso da operação
- `count` (number): Quantidade de emails novos sincronizados

---

### Sucesso - Nenhum Email Novo

**Status:** `200 OK`

**Resposta:**

```json
{
  "success": true,
  "count": 0,
  "message": "Nenhum e-mail novo."
}
```

---

### Erro - Configuração Não Encontrada

**Status:** `200 OK` (retorna objeto de erro, não exceção)

**Resposta:**

```json
{
  "success": false,
  "message": "Configuração não encontrada ou inativa."
}
```

**Causas possíveis:**

- Empresa não tem configuração de email cadastrada
- Configuração existe mas está inativa (`is_active: false`)
- Campos `imap_host` ou `imap_port` não estão configurados

---

### Erro - Falha na Conexão IMAP

**Status:** `400 Bad Request`

**Resposta:**

```json
{
  "statusCode": 400,
  "message": "Erro ao sincronizar: <mensagem_de_erro>",
  "error": "Bad Request"
}
```

**Causas possíveis:**

- Credenciais IMAP incorretas
- Servidor IMAP inacessível
- Porta bloqueada pelo firewall
- Timeout de conexão
- Certificado SSL inválido

---

## 📋 Requisitos Prévios

### 1. Configuração de Email Ativa

A empresa deve ter uma configuração de email cadastrada e ativa:

```json
{
  "company_id": 1,
  "smtp_host": "smtp.gmail.com",
  "smtp_port": 587,
  "smtp_user": "contato@empresa.com",
  "smtp_password": "senha_segura",
  "imap_host": "imap.gmail.com", // ✅ Obrigatório
  "imap_port": 993, // ✅ Obrigatório (padrão: 993)
  "is_active": true // ✅ Deve estar ativa
}
```

### 2. Credenciais IMAP Válidas

- `imap_host`: Host do servidor IMAP (ex: `imap.gmail.com`)
- `imap_port`: Porta IMAP (padrão: 993 para SSL/TLS)
- `smtp_user`: Usuário/email da conta
- `smtp_password`: Senha da conta

### 3. Configurações Comuns de Servidores

#### Gmail

```json
{
  "imap_host": "imap.gmail.com",
  "imap_port": 993
}
```

#### Outlook/Office 365

```json
{
  "imap_host": "outlook.office365.com",
  "imap_port": 993
}
```

#### Yahoo

```json
{
  "imap_host": "imap.mail.yahoo.com",
  "imap_port": 993
}
```

---

## 💡 Exemplos de Uso

### JavaScript/TypeScript (Fetch API)

```typescript
async function syncEmails(companyId: number, token: string) {
  try {
    const response = await fetch(`/companies/${companyId}/emails/sync`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    });

    const result = await response.json();

    if (result.success) {
      console.log(`✅ ${result.count} emails sincronizados`);
    } else {
      console.error(`❌ Erro: ${result.message}`);
    }

    return result;
  } catch (error) {
    console.error("Erro na requisição:", error);
    throw error;
  }
}

// Uso
syncEmails(1, "seu_token_jwt").then((result) => {
  if (result.success) {
    console.log(`Sincronização concluída: ${result.count} emails novos`);
  }
});
```

### Axios

```typescript
import axios from "axios";

async function syncEmails(companyId: number, token: string) {
  try {
    const response = await axios.post(
      `/companies/${companyId}/emails/sync`,
      {},
      {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      }
    );

    return response.data;
  } catch (error) {
    if (error.response) {
      // Erro da API (400, 401, etc.)
      console.error("Erro da API:", error.response.data);
    } else {
      // Erro de rede
      console.error("Erro de rede:", error.message);
    }
    throw error;
  }
}
```

### React Hook

```typescript
import { useState } from 'react';

function useEmailSync(companyId: number) {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  const sync = async () => {
    setLoading(true);
    setError(null);

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/companies/${companyId}/emails/sync`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Erro ao sincronizar');
      }

      setResult(data);
      return data;
    } catch (err: any) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return { sync, loading, result, error };
}

// Uso no componente
function EmailSyncButton({ companyId }: { companyId: number }) {
  const { sync, loading, result, error } = useEmailSync(companyId);

  return (
    <div>
      <button onClick={sync} disabled={loading}>
        {loading ? 'Sincronizando...' : 'Sincronizar Emails'}
      </button>

      {result && (
        <p>
          {result.success
            ? `✅ ${result.count} emails sincronizados`
            : `❌ ${result.message}`
          }
        </p>
      )}

      {error && <p className="error">Erro: {error}</p>}
    </div>
  );
}
```

---

## 🔍 Detalhes Técnicos

### Sincronização Incremental

A sincronização usa o campo `remote_uid` (UID único do servidor IMAP) para identificar emails já sincronizados:

1. **Primeira sincronização**: Busca todos os emails (UID > 0)
2. **Sincronizações subsequentes**: Busca apenas emails com UID maior que o último salvo

**Exemplo:**

- Último UID no banco: `12345`
- Próxima sincronização busca: `UID > 12345`
- Apenas emails novos são baixados

### Prevenção de Duplicatas

O sistema possui **duas camadas** de proteção contra duplicatas:

1. **Busca incremental**: Só busca UIDs maiores que o último
2. **Verificação antes de salvar**: Checa se o UID já existe no banco

### Campos Extraídos do Email

Durante a sincronização, os seguintes campos são extraídos e salvos:

| Campo             | Fonte           | Descrição                         |
| ----------------- | --------------- | --------------------------------- |
| `remote_uid`      | IMAP UID        | ID único no servidor IMAP         |
| `message_id`      | Email headers   | ID global do cabeçalho            |
| `subject`         | Email headers   | Assunto do email                  |
| `snippet`         | Gerado          | Primeiros 150 caracteres do texto |
| `body_text`       | Email body      | Corpo em texto puro               |
| `body_html`       | Email body      | Corpo em HTML                     |
| `from_address`    | Email headers   | Remetente `{name, address}`       |
| `to_address`      | Email headers   | Destinatários `[{name, address}]` |
| `received_at`     | Email headers   | Data de recebimento               |
| `has_attachments` | Email structure | Flag de anexos                    |
| `direction`       | Fixo            | Sempre `"INCOMING"`               |
| `folder`          | Fixo            | Sempre `"INBOX"`                  |

### Tratamento de Erros Individuais

Se um email específico falhar durante o processamento:

- O erro é logado
- O email é pulado
- A sincronização continua com os próximos emails
- O contador `savedCount` reflete apenas emails salvos com sucesso

---

## ⚠️ Limitações e Considerações

### 1. Timeout de Conexão

- **authTimeout**: 10 segundos
- Se a autenticação demorar mais, a conexão falhará

### 2. TLS/SSL

- **rejectUnauthorized**: `false` (permite certificados auto-assinados)
- Para produção, considere validar certificados adequadamente

### 3. Marcação de Lidos

- **markSeen**: `false`
- Emails **não são marcados como lidos** no servidor IMAP
- Permite re-sincronização se necessário

### 4. Pasta Fixa

- Atualmente sincroniza apenas da pasta **INBOX**
- Emails em outras pastas não são sincronizados

### 5. Direção Fixa

- Todos os emails sincronizados são marcados como `direction: "INCOMING"`
- Emails enviados devem ser sincronizados separadamente (se necessário)

---

## 🔄 Fluxo Recomendado

### Sincronização Manual

```typescript
// 1. Usuário clica em "Sincronizar Emails"
const result = await syncEmails(companyId, token);

// 2. Verifica resultado
if (result.success && result.count > 0) {
  // 3. Atualiza lista de emails na UI
  await refreshEmailList(companyId);

  // 4. Mostra notificação
  showNotification(`${result.count} novos emails sincronizados`);
}
```

### Sincronização Automática (Polling)

```typescript
// Sincronizar a cada 5 minutos
setInterval(
  async () => {
    try {
      const result = await syncEmails(companyId, token);
      if (result.success && result.count > 0) {
        console.log(`${result.count} novos emails`);
        // Atualizar UI
      }
    } catch (error) {
      console.error("Erro na sincronização automática:", error);
    }
  },
  5 * 60 * 1000
); // 5 minutos
```

---

## 🐛 Troubleshooting

### Erro: "Configuração não encontrada ou inativa"

**Solução:**

1. Verificar se a empresa tem configuração de email cadastrada
2. Verificar se `is_active: true`
3. Verificar se `imap_host` e `imap_port` estão preenchidos

### Erro: "Erro ao sincronizar: Connection timeout"

**Soluções:**

1. Verificar se o servidor IMAP está acessível
2. Verificar se a porta não está bloqueada pelo firewall
3. Verificar credenciais (usuário e senha)
4. Para Gmail, pode ser necessário usar "Senha de App" ao invés da senha normal

### Erro: "Erro ao sincronizar: Invalid credentials"

**Soluções:**

1. Verificar se `smtp_user` e `smtp_password` estão corretos
2. Para Gmail, verificar se "Acesso a app menos seguro" está habilitado OU usar "Senha de App"
3. Verificar se a conta não está bloqueada por segurança

### Nenhum email é sincronizado (mesmo tendo emails novos)

**Possíveis causas:**

1. Último UID no banco está muito alto (emails antigos foram deletados do servidor)
2. Emails estão em outra pasta (não INBOX)
3. UIDs do servidor IMAP foram resetados

**Solução:**

- Verificar último `remote_uid` no banco
- Verificar se há emails no servidor com UID maior

---

## 📊 Monitoramento

### Logs do Servidor

A função gera logs detalhados:

```
🔄 Iniciando sync IMAP para a empresa 1
🔎 Último Remote UID no banco: 12345
📥 Baixando 5 novos e-mails...
```

### Métricas Recomendadas

- **Frequência de sincronização**: Quantas vezes por dia/hora
- **Taxa de sucesso**: % de sincronizações bem-sucedidas
- **Tempo médio**: Tempo médio de cada sincronização
- **Emails por sincronização**: Média de emails novos por sync

---

## 🔐 Segurança

### Credenciais

- Senhas são armazenadas criptografadas no banco
- Nunca exponha credenciais em logs ou respostas da API
- Use HTTPS em produção

### Rate Limiting

Considere implementar rate limiting para evitar:

- Sincronizações muito frequentes
- Sobrecarga no servidor IMAP
- Bloqueio da conta por atividade suspeita

**Recomendação:** Máximo 1 sincronização a cada 5 minutos por empresa

---

## 📝 Notas Finais

- A sincronização é **assíncrona** e pode demorar alguns segundos dependendo da quantidade de emails
- Emails com erro individual não interrompem a sincronização completa
- O campo `remote_uid` é crítico - não deve ser modificado manualmente
- Para re-sincronizar todos os emails, seria necessário resetar o último `remote_uid` no banco (não recomendado)

---

## 📞 Suporte

Para dúvidas ou problemas, consulte a documentação do projeto ou entre em contato com a equipe de desenvolvimento.

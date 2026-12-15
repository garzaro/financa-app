# Auditoria do F5

Guia do time de frontend para diagnosticar por que o F5 ainda abre `/sign-in` depois de um login `200`.

A ordem segue o caminho físico do cookie: `Set-Cookie` no login, armazenamento no navegador, header `Cookie` no refresh, resposta do backend e estado do frontend.

## Passo a passo

### Passo 0 — Confirme a URL da API

Abra DevTools, aba Network, e faça login. Compare a origem da página com `VITE_API_BASE_URL`.

Falha observável: host ou esquema diferente entre a página e a API.

Correção: use o mesmo host e o mesmo esquema. Veja "Regra de host e site".

### Passo 1 — Prove o `Set-Cookie` no login

Abra `POST /api/auth/sign-in`, Response Headers, e procure `Set-Cookie`.

Header esperado em desenvolvimento:

```
Set-Cookie: refresh_token=...; Path=/api/auth; HttpOnly; SameSite=Strict
```

Falha observável: não há `Set-Cookie`.

Correção: revise CORS e `withCredentials` no login.

### Passo 2 — Prove o armazenamento

Abra Application, Cookies, `http://localhost:8080`, e procure `refresh_token`.

Verifique também se existe outro `refresh_token` antigo com `Path=/` ou `Domain` diferente. Dois cookies com o mesmo nome podem fazer o Spring ler o valor errado.

O DevTools pode listar o cookie em `http://localhost:3000`, mesmo com o login em `http://localhost:8080`. Isso é normal. Cookies não são separados por porta. O host é o mesmo (`localhost`) e o `Path=/api/auth` define onde o cookie é enviado.

Falha observável: o cookie não está na lista, ou há cookie duplicado.

Correção: ajuste `Secure`/`SameSite`/`Path` ou limpe os cookies antigos.

### Passo 3 — Prove o envio no F5

Ative Preserve log. Dê F5. Abra `POST /api/auth/refresh`, Request Headers, e procure `Cookie`.

Falha observável: o header `Cookie` não tem `refresh_token`.

Correção: revise host, site, `Path` e `SameSite`.

### Passo 4 — Leia a resposta do refresh

- `401` sem corpo e header `Cookie` ausente: o cookie não chegou. Volte aos passos 0 a 3.
- `401` sem corpo mas header `Cookie` presente: exceção conhecida; revise backend (store, rotação, remoção da chave, TTL, validação do token).
- `401` com JSON: o cookie chegou ao backend; revise store de refresh, TTL ou rotação.
- `200` com `accessToken`: o backend está correto. Siga para o passo 5.

### Passo 5 — Prove o estado do frontend

Confirme que o interceptor grava o token e que `isLoading` vira `false`. Confirme que `ProtectedRoute` lê `isAuthenticated` depois do refresh.

Falha observável: o refresh retorna `200` e a tela ainda redireciona.

Correção: ajuste o estado ou o guard.

## Tabela dos dois `401`

O backend tem dois `401` diferentes. A resposta separa a causa em cenário típico.

| Resposta | Significado típico | Passo de origem | Correção |
|---|---|---|---|
| `401` sem corpo | Em geral o cookie não chegou ao controller. | Passos 0 a 3 | Host, site, `Path`, `Secure` ou armazenamento. Confirmar header `Cookie`. |
| `401` com JSON | O cookie chegou e o token não existe no store. | Passo 4 | Store de refresh, TTL ou rotação. |

Exceção observada em 2026-12-01: com cookie `refresh_token` presente no Request Headers e `withCredentials` ativo, o backend ainda pode devolver `401` sem corpo e remover a chave do token do store. Nesta exceção, o corpo vazio não prova ausência do cookie. A correção é investigar backend (store, rotação, TTL, validação do token) após confirmar que o header `Cookie` foi enviado.

## Árvore de decisão

```
F5
 |
 v
POST /api/auth/refresh
 |
 +-- Sem Set-Cookie no login? ----------> Causa: CORS/credenciais no login
 |
 +-- Cookie ausente em Application? -----> Causa: navegador rejeitou o cookie
 |
 +-- Sem Cookie no header? --------------> Causa: host/site, SameSite, Path ou Secure
 |
 +-- 401 sem corpo e sem Cookie no header? -> Causa: cookie não chegou ao controller
 |
 +-- 401 sem corpo mas Cookie no header? ---> Causa: backend rejeitou/invalidou (store/rotação/TTL)
 |
 +-- 401 com JSON? ----------------------> Causa: token inválido no store
 |
 +-- 200 com redirect? ------------------> Causa: estado ou guard do frontend
```

## Tabela de causas e correções

| Causa | Correção |
|---|---|
| Cookie não armazenado | `COOKIE_SECURE=false` em dev, ou HTTPS local. |
| Cookie não enviado | Mesmo host e site; `SameSite=None; Secure` + CSRF para cross-site. |
| `401` com JSON | Verificar o store de refresh, o TTL e a rotação. |
| `401` sem corpo | O cookie não chegou; repetir os passos 1 a 3. |
| `200` com redirect | Corrigir o estado ou o guard no frontend. |
| Cookie duplicado | Limpar cookies antigos e padronizar o `Path`. |
| Processo antigo no backend | Recompilar e reiniciar após mudar `COOKIE_SECURE`. |

Todo nó terminal da árvore aponta para uma linha desta tabela.

## Diagnóstico de desenvolvimento

O interceptor classifica a falha do refresh quando `VITE_ENABLE_HTTP_LOG=true`.

| Resposta do refresh | Classificação no console |
|---|---|
| `401` sem corpo | `cookie ausente` |
| `401` com JSON | `token inválido` |

O log não inclui o valor do cookie nem dados pessoais. Exemplo:

```
[http][refresh] { classificacao: "cookie ausente" }
```

Use a classificação antes de investigar:

- `cookie ausente`: o cookie não chegou ao controller. Revise host, site, `Path` e o atributo `Secure`.
- `token inválido`: o cookie chegou. Revise o store de refresh e a rotação.

## Política de cookie por ambiente

O backend lê o atributo `Secure` de `app.cookie.secure`, que vem da variável `COOKIE_SECURE`.

| Ambiente | Esquema | `COOKIE_SECURE` | `Set-Cookie` esperado |
|---|---|---|---|
| Desenvolvimento local | HTTP | `false` | sem o atributo `Secure` |
| Produção | HTTPS | `true` | com o atributo `Secure` |

Regras:

- Use `Secure=false` apenas em HTTP local.
- Use `Secure=true` em produção com HTTPS.
- O Spring lê o `.env` no boot. Depois de mudar `COOKIE_SECURE`, reinicie o backend.
- Confirme o valor no header `Set-Cookie` do login.

## Regra de host e site

O navegador compara o site da página com o site da API.

- Página em `http://localhost:3000` e API em `http://localhost:8080`: mesmo site. O cookie é enviado.
- Página em `http://localhost:3000` e API em `http://127.0.0.1:8080`: sites diferentes. `SameSite=Strict` bloqueia o cookie.
- Página em `http://localhost:3000` e API em `https://api.exemplo.com`: sites diferentes. `SameSite=Strict` bloqueia o cookie.

Com o `.env` atual, `VITE_API_BASE_URL=http://localhost:8080` combina com a página em `http://localhost:3000`. Abrir a página em `127.0.0.1:3000` quebra a combinação.

Correção: use o mesmo host e o mesmo esquema na página e na API.

## Decisão cross-site

| Cenário | Cookie | Requisito extra |
|---|---|---|
| Mesmo site | `SameSite=Strict` | Nenhum |
| Sites diferentes | `SameSite=None; Secure` | Proteção CSRF |

Critério de escolha:

- Prefira um proxy no mesmo site, como `/api` no domínio do frontend. Ele mantém `SameSite=Strict` e dispensa CSRF.
- Use `SameSite=None; Secure` apenas quando o proxy não for possível.

## Matriz de navegadores

| Navegador | `Secure` em `http://localhost` | `SameSite=Strict` entre hosts diferentes |
|---|---|---|
| Chrome atual | Aceita | Bloqueia |
| Firefox atual | Aceita | Bloqueia |
| Safari | Pode rejeitar | Bloqueia |

Valide no dispositivo real quando o público incluir Safari.

## Verificação do header no backend

Evidência de 2026-12-01, backend em `http://localhost:8080`, origem `http://localhost:3000`.

Antes do restart, o processo era anterior ao `.env` e devolvia `Secure`:

```
Set-Cookie: refresh_token=...; Path=/api/auth; Max-Age=8640; ...; Secure; HttpOnly; SameSite=Strict
```

Depois de recompilar e reiniciar, o `.env` com `COOKIE_SECURE=false` passou a valer:

```
Set-Cookie: refresh_token=...; Path=/api/auth; Max-Age=8640; ...; HttpOnly; SameSite=Strict
```

Resultado:

- `Path=/api/auth`, `HttpOnly` e `SameSite=Strict` estão corretos.
- O atributo `Secure` não aparece, como o perfil de desenvolvimento exige.

Lição: mudar `COOKIE_SECURE` exige recompilar e reiniciar. Um processo antigo mantém o valor anterior.

## Apêndice: evidência do F5

Preencha com a captura do navegador. Não inclua o valor do token nem dados pessoais.

| Ponto | O que registrar | Resultado |
|---|---|---|
| 1. `Set-Cookie` no login | presença e atributos | Confirmado. `Path=/api/auth`, `HttpOnly`, `SameSite=Strict`, `Secure` ausente em dev HTTP. |
| 2. Cookie em Application | presença e `Path` | Confirmado. Host `localhost`, `Path=/api/auth`, `SameSite=Strict`. Listado em `http://localhost:3000`; cookies não são separados por porta. |
| 3. Header `Cookie` no refresh | presença de `refresh_token` | Confirmado após login e F5 em `/home` (ex.: `refresh_token=...` no Request Headers). |
| 4. Resposta do refresh | status e corpo | `401 Unauthorized`, corpo vazio em `POST http://localhost:8080/api/auth/refresh` com `withCredentials`. Mesmo com cookie enviado, o backend pode responder 401 sem corpo e remover o token do store (ver exceção na Tabela dos dois `401`). |

Evidência coletada em 2026-12-01. Repita com aba Network limpa: limpe a lista, faça login, só depois dê F5.

Data, navegador e origem da página ficam no topo da captura.

## Matriz manual do F5

Execute os cinco cenários em cada navegador. Limpe a aba Network antes de cada F5 para não inspecionar uma requisição antiga.

| Cenário | Como preparar | Chrome | Firefox |
|---|---|---|---|
| Sessão válida | Faça login e dê F5 | pendente | pendente |
| Sem cookie | Apague `refresh_token` em Application e dê F5 | pendente | pendente |
| Cookie expirado | Ajuste a expiração do cookie para o passado e dê F5 | pendente | pendente |
| Access token expirado | Aguarde o JWT expirar e dê F5 | pendente | pendente |
| Host diferente | Use a API em `127.0.0.1:8080` com a página em `localhost:3000` | pendente | pendente |

Para cada linha, registre a data, o navegador e o desfecho: `permanece logado` ou `abre /sign-in`.

# Publicar no Railway

## O que vai para o Railway

| Arquivo | Para que serve |
|---|---|
| `index.html` | O sistema inteiro (telas, regras, login). |
| `server.js` | Servidor mínimo: entrega a página e coloca nela o Client ID do Google. |
| `package.json` | Diz ao Railway para rodar `npm start` (`node server.js`). |
| `.gitignore` | Deixa de fora arquivos locais (`.env`, `.claude/`). |

Não há dependências para instalar.

## Passo a passo

1. Suba esses arquivos para um repositório no GitHub (ou use `railway up` pela linha de comando).
2. No Railway: **New Project → Deploy from GitHub repo** e escolha o repositório.
3. Em **Variables**, crie:

   | Nome | Valor |
   |---|---|
   | `GOOGLE_CLIENT_ID` | `836001076091-tgok9hot9u1tolip4c5pogi7i7leo55o.apps.googleusercontent.com` |

   A porta (`PORT`) o Railway define sozinho, então não crie essa variável.
4. Em **Settings → Networking**, clique em **Generate Domain** (ou ligue um domínio próprio, ex.: `frequencia.acmrio.org.br`).
5. **No Google Cloud (TI):** no ID do cliente OAuth, em **Origens JavaScript autorizadas**, adicione o endereço gerado no passo 4, ex.: `https://nome-do-projeto.up.railway.app`. Coloque só o endereço, sem caminho e sem barra no fim. Sem isso, o Google mostra **Erro 400: origin_mismatch**.
6. Abra o endereço e entre com a conta Google @acmrio.org.br. No primeiro acesso, a primeira conta que entrar vira administradora.

## Trocar o Client ID depois

Altere `GOOGLE_CLIENT_ID` em **Variables**. O Railway reinicia o serviço sozinho. O valor da variável vale mais que o campo da tela **Usuários**.

## Conferir se está no ar

- `https://SEU-ENDERECO/healthz` responde `ok`.
- Nos logs do Railway aparece `login com Google ativo`. Se aparecer `desativado`, a variável está faltando ou com valor errado.

## Importante: onde ficam os dados

Os dados (alunos, turmas, chamadas) continuam salvos **no navegador de cada pessoa**. O servidor não guarda nada. Professores em computadores diferentes não veem os mesmos dados, e limpar o navegador apaga tudo. Façam backup em JSON com frequência (botão dentro do sistema). Para todos usarem o mesmo cadastro, é preciso acrescentar um banco de dados.

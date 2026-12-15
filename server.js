"use strict";
/*
  Servidor mínimo para publicar o Controle de Frequência (ex.: no Railway).
  Sem dependências: só Node.

  - Serve o index.html em "/".
  - Coloca na página o Client ID do Google lido da variável de ambiente
    GOOGLE_CLIENT_ID (o Client ID não é segredo: o Google exige que ele
    fique visível na página).
  - Usa a porta da variável PORT (o Railway define sozinho).

  Os dados do sistema continuam no navegador de cada pessoa (localStorage);
  este servidor não guarda nada.
*/
const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = Number(process.env.PORT) || 8080;
const CLIENT_ID_RE = /^[0-9]+-[a-z0-9]+\.apps\.googleusercontent\.com$/i;
const MARKER = '"" /*__GOOGLE_CLIENT_ID__*/';

const rawClientId = String(process.env.GOOGLE_CLIENT_ID || "").trim();
let clientId = "";
if (!rawClientId) {
  console.warn("Aviso: GOOGLE_CLIENT_ID não definido. O botão \"Entrar com Google\" fica desativado.");
} else if (!CLIENT_ID_RE.test(rawClientId)) {
  console.warn("Aviso: GOOGLE_CLIENT_ID inválido (formato esperado: 000000000000-xxxx.apps.googleusercontent.com). "
    + "O botão \"Entrar com Google\" fica desativado.");
} else {
  clientId = rawClientId;
}

const template = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
if (!template.includes(MARKER)) {
  console.error("Erro: o index.html não tem o marcador do GOOGLE_CLIENT_ID. Confira a linha 'var GOOGLE_CLIENT_ID'.");
  process.exit(1);
}
const page = Buffer.from(template.replace(MARKER, () => JSON.stringify(clientId)), "utf8");

const securityHeaders = {
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "X-Frame-Options": "DENY",
  /* Permite a janela de login do Google conversar com a página. */
  "Cross-Origin-Opener-Policy": "same-origin-allow-popups",
};

const server = http.createServer((req, res) => {
  const pathname = String(req.url || "/").split("?")[0];

  if (req.method !== "GET" && req.method !== "HEAD") {
    res.writeHead(405, { Allow: "GET, HEAD", ...securityHeaders });
    res.end();
    return;
  }

  if (pathname === "/healthz") {
    res.writeHead(200, { "Content-Type": "text/plain; charset=utf-8", ...securityHeaders });
    res.end(req.method === "HEAD" ? undefined : "ok");
    return;
  }

  if (pathname !== "/" && pathname !== "/index.html") {
    res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8", ...securityHeaders });
    res.end(req.method === "HEAD" ? undefined : "Página não encontrada.");
    return;
  }

  res.writeHead(200, {
    "Content-Type": "text/html; charset=utf-8",
    "Content-Length": page.length,
    "Cache-Control": "no-cache",
    ...securityHeaders,
  });
  res.end(req.method === "HEAD" ? undefined : page);
});

server.listen(PORT, () => {
  console.log("Controle de Frequência no ar na porta " + PORT
    + (clientId ? " (login com Google ativo)." : " (login com Google desativado)."));
});

import {
    inserirUrl, buscarPorCodigo, registrarAcesso, listarUrls
} from "./banco";
import { gerarCodigo, urlValida, codigoValido } from "./util";
import type { RespostaErro } from "./tipos";

function json(dados: unknown, status: number = 200): Response {
    return new Response(JSON.stringify(dados, null, 2), {
        status,
        headers: { "Content-Type": "application/json; charset=utf-8" },
    });
}
function erro(mensagem: string, status: number): Response {
    const resp: RespostaErro = { erro: mensagem };
    return json(resp, status);
}

const PORTA = Number(Bun.env.PORTA) || 3000;

const servidor = Bun.serve({
    port: PORTA,
    async fetch(req: Request): Promise<Response> {
        const url = new URL(req.url);
        const caminho = url.pathname;
        const metodo = req.method;

        // POST /api/encurtar -> cria nova URL curta
        if (metodo === "POST" && caminho === "/api/encurtar") {
            const corpo = await req.json() as { urlOriginal?: string; codigo?: string; expiraEm?: string };
            if (!corpo.urlOriginal || !urlValida(corpo.urlOriginal)) {
                return erro("URL inválida. Forneça http:// ou https://", 400);
            }
            let codigo: string;
            if (corpo.codigo) {
                if (!codigoValido(corpo.codigo)) {
                    return erro("Código inválido. Use apenas letras e números, entre 4 e 10 caracteres", 400);
                }
                if (buscarPorCodigo(corpo.codigo)) {
                    return erro("Código já existe", 409);
                }
                codigo = corpo.codigo;
            } else {
                codigo = gerarCodigo();
            }
            const registro = inserirUrl(codigo, corpo.urlOriginal, corpo.expiraEm);
            return json(registro, 201);
        }

        // GET /api/urls -> lista todas
        if (metodo === "GET" && caminho === "/api/urls") {
            return json(listarUrls());
        }

        // GET /stats/:codigo -> página de estatísticas
        if (metodo === "GET" && /^\/stats\/[A-Za-z0-9]{4,10}$/.test(caminho)) {
            const codigo = caminho.split("/")[2];
            const registro = buscarPorCodigo(codigo);
            if (!registro) return erro("Código não encontrado", 404);
            const urlCurta = `${url.origin}/${codigo}`;
            const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(urlCurta)}`;
            const expiracaoHtml = registro.expiraEm
                ? `<p><strong>Expira em:</strong> ${registro.expiraEm}</p>`
                : "";
            const html = `<!DOCTYPE html>
<html lang="pt-BR">
<head><meta charset="UTF-8"><title>Estatísticas — ${codigo}</title></head>
<body>
  <h1>Estatísticas do link /${codigo}</h1>
  <p><strong>URL original:</strong> <a href="${registro.urlOriginal}">${registro.urlOriginal}</a></p>
  <p><strong>Criado em:</strong> ${registro.criadoEm}</p>
  <p><strong>Acessos:</strong> ${registro.acessos}</p>
  ${expiracaoHtml}
  <h2>QR Code</h2>
  <img src="${qrUrl}" alt="QR Code para ${urlCurta}" />
</body>
</html>`;
            return new Response(html, { headers: { "Content-Type": "text/html; charset=utf-8" } });
        }

        // GET /:codigo -> redireciona
        if (metodo === "GET" && /^\/[A-Za-z0-9]{4,10}$/.test(caminho)) {
            const codigo = caminho.slice(1);
            const registro = buscarPorCodigo(codigo);
            if (!registro) return erro("Código não encontrado", 404);
            if (registro.expiraEm && new Date(registro.expiraEm) < new Date()) {
                return erro("Link expirado", 410);
            }
            registrarAcesso(codigo);
            return Response.redirect(registro.urlOriginal, 302);
        }

        // GET / -> serve o frontend
        if (metodo === "GET" && caminho === "/") {
            return new Response(Bun.file("./public/index.html"));
        }
        if (metodo === "GET" && caminho === "/app.js") {
            return new Response(Bun.file("./public/app.js"));
        }
        if (metodo === "GET" && caminho === "/estilos.css") {
            return new Response(Bun.file("./public/estilos.css"));
        }

        return erro("Rota não encontrada", 404);
    },
});

console.log(`■ Servidor pronto em http://localhost:${servidor.port}`);

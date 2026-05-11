const btn = document.getElementById("btn");
const inputUrl = document.getElementById("url");
const inputCodigo = document.getElementById("codigo");
const inputExpira = document.getElementById("expiraEm");
const resultado = document.getElementById("resultado");
const tbody = document.querySelector("#tabela tbody");

async function carregarLista() {
    const resp = await fetch("/api/urls");
    const lista = await resp.json();
    tbody.innerHTML = lista.map(u => {
        const expirado = u.expiraEm && new Date(u.expiraEm) < new Date();
        const expiraTexto = u.expiraEm
            ? `<span class="${expirado ? "expirado" : ""}">${new Date(u.expiraEm).toLocaleString("pt-BR")}</span>`
            : "—";
        return `
 <tr class="${expirado ? "linha-expirada" : ""}">
 <td><a href="/${u.codigo}" target="_blank">${u.codigo}</a></td>
 <td class="url-original" title="${u.urlOriginal}">${u.urlOriginal}</td>
 <td>${u.acessos}</td>
 <td>${expiraTexto}</td>
 <td><a href="/stats/${u.codigo}" target="_blank">ver</a></td>
 </tr>`;
    }).join("");
}

btn.addEventListener("click", async () => {
    const corpo = { urlOriginal: inputUrl.value };
    if (inputCodigo.value.trim()) corpo.codigo = inputCodigo.value.trim();
    if (inputExpira.value) corpo.expiraEm = new Date(inputExpira.value).toISOString().slice(0, 19);

    const resp = await fetch("/api/encurtar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(corpo),
    });
    const dados = await resp.json();
    if (!resp.ok) {
        resultado.innerHTML = `<div class="resultado erro">■ ${dados.erro}</div>`;
        return;
    }
    const curta = `${location.origin}/${dados.codigo}`;
    resultado.innerHTML = `
 <div class="resultado">
 ■ URL curta: <a href="${curta}" target="_blank">${curta}</a>
 &nbsp;|&nbsp; <a href="/stats/${dados.codigo}" target="_blank">estatísticas</a>
 </div>`;
    inputUrl.value = "";
    inputCodigo.value = "";
    inputExpira.value = "";
    carregarLista();
});

carregarLista();

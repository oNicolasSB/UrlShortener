# encurtadorurl

Encurtador de URLs construído com [Bun](https://bun.com) e SQLite.

## Instalação

```bash
bun install
```

## Executar

```bash
bun run index.ts
```

## Variáveis de ambiente

O arquivo `.env` na raiz do projeto controla as configurações:

```
PORTA=3000
```

Para alterar a porta, edite o valor de `PORTA` no `.env` antes de iniciar o servidor. Exemplo para usar a porta 8080:

```
PORTA=8080
```

## Rotas

| Método | Rota               | Descrição                                      |
|--------|--------------------|------------------------------------------------|
| POST   | `/api/encurtar`    | Cria uma URL curta                             |
| GET    | `/api/urls`        | Lista todas as URLs cadastradas                |
| GET    | `/stats/:codigo`   | Página HTML com estatísticas do link           |
| GET    | `/:codigo`         | Redireciona para a URL original                |

### POST /api/encurtar

Corpo (JSON):

```json
{
  "urlOriginal": "https://exemplo.com",
  "codigo": "meulink",
  "expiraEm": "2026-12-31T23:59:59"
}
```

- `urlOriginal` — obrigatório
- `codigo` — opcional; apenas letras e números, 4–10 caracteres; retorna `409` se já existir
- `expiraEm` — opcional; data/hora ISO; após essa data o link retorna `410 Gone`

## Testes

```bash
bun test
```

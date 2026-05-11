import { expect, test, describe } from "bun:test";
import { gerarCodigo, urlValida } from "./util";

describe("gerarCodigo", () => {
    test("gera com 6 caracteres por padrão", () => {
        expect(gerarCodigo()).toHaveLength(6);
    });
});

describe("urlValida", () => {
    test("aceita http e https", () => {
        expect(urlValida("https://ifes.edu.br")).toBe(true);
    });
    test("rejeita string aleatória", () => {
        expect(urlValida("abc")).toBe(false);
    });
});

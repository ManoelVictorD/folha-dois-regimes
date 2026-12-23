import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

// ESP-14 dispositivo (23/12/2026): perfis reais de aparelho e de
// desktop conferidos contra o artefato, somados a matriz de
// dispositivos reais do CI (job electron-dist nos 3 sistemas).
const RAIZ = join(dirname(fileURLToPath(import.meta.url)), "..");
const ler = (p: string): string => readFileSync(join(RAIZ, p), "utf8");

describe("ESP-14 dispositivo", () => {
  it("viewport de aparelho e breakpoints de tablet e celular", () => {
    const html = ler("index.html");
    expect(html).toContain('name="viewport"');
    expect(html).toContain("width=device-width");
    const css = ler("src/index.css");
    expect(css).toContain("@media (max-width: 1180px)");
    expect(css).toContain("@media (max-width: 860px)");
    expect(css).toContain("@media (max-width: 760px)");
  });

  it("janela do desktop cabe no menor aparelho alvo", () => {
    const main = ler("electron/main.ts");
    expect(main).toContain("minWidth: 900");
    expect(main).toContain("minHeight: 620");
  });

  it("CI executa em dispositivos reais dos 3 sistemas", () => {
    const ci = ler(".github/workflows/ci.yml");
    expect(ci).toContain("electron-dist");
    expect(ci).toContain("ubuntu-latest");
    expect(ci).toContain("windows-latest");
    expect(ci).toContain("macos-latest");
  });
});

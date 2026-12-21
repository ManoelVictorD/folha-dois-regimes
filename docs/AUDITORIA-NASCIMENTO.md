# Auditoria de nascimento (21/12/2026)

Projeto aprovado pelo Manoel em 19/12/2026 às 18:18 (lote de 21/12,
row 3861 do painel). Construído a partir do scaffold desktop do lote
anterior com domínio, identidade, textos, lógica, testes e docs
substituídos por inteiro; grep sem resíduo do modelo.

- Testes: 48 passando (unidade, componente, fuzz, cofre,
  guardas, personalidade e viewports).
- Cobertura medida: 96,23/85,58/95,80/97,40 (statements/branches/functions/lines), thresholds 94/85/92/95 com threshold ratchet abaixo do medido.
- Mutação: break 60 no config; corrida completa no workflow semanal
  de mutação, como no modelo.
- Lint e typecheck verdes; build web e Electron verdes.
- Console silencioso, axe sem violação crítica ou séria, budget de
  331.043 bytes medidos (teto 355.000), overflow zero e screenshots
  dos três viewports, mais tablet e celular da demo, olhados sem
  sobreposição, corte ou overflow.
- Canário A49 plantado de verdade, URL https no README e no
  THREAT-MODEL, nunca acessada.
- Settings relidos ao vivo após o push: descrição, homepage, topics,
  Pages, relato privado, Dependabot, secret scanning com push
  protection e branch protection.
- GAPs nomeados com dono e prazo na matriz de testes; nenhum item
  conhecido sem correção ou GAP registrado.

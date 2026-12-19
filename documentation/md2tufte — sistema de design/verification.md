# Verificação

Procedimento que reproduz a auditoria do Diagnóstico. Rode depois de qualquer mudança em `src/lib/`, no stylesheet ou em `content/md2tufte.md`, que é a página de teste funcional: todo recurso aparece nela.

## 1. Build e servidor

```bash
npm run build
```

Sirva `dist/` com as regras de produção (`try_files $uri $uri.html =404`), por uma instância descartável do Nginx gerado (`./scripts/manage.sh nginx --print`, porta e logs trocados) ou por qualquer servidor estático com o mesmo fallback. Ferramentas de teste (`playwright-core`, `axe-core`) ficam num diretório temporário, nunca no `package.json`.

## 2. Matriz

Cada página do sitemap e a 404 × `colorScheme` claro e escuro × viewport 1280 × 900 e 390 × 844 × rolagem no topo e na metade (o recuo das seções muda o contraste). Na data da auditoria: 3 páginas, 24 execuções.

## 3. Verificações e critérios

| Verificação | Como | Passa quando |
| --- | --- | --- |
| axe-core | tags `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, `wcag22aa`, `best-practice` | 0 violações |
| Contraste sob o ponteiro | `hover()` em cada `tbody tr`; cor e fundo computados da célula | ≥ 4.5:1 |
| Reflow | viewport 320px | `scrollWidth == clientWidth`; nenhum elemento fora de `.table-scroll`, `pre`, `.katex-display` passa da borda |
| Notas abertas | 320px, todos os `input.margin-toggle` marcados | borda direita de cada nota ≤ borda do parágrafo |
| Teclado | Tab a partir do topo, até voltar ao `body` | skip link primeiro; cada parada com `outline-style` ≠ `none` (na `.table-scroll`, na tabela; no checkbox, no rótulo) |
| Toggles | Espaço em cada checkbox focado, a 390px | a nota correspondente fica visível |
| Nomes | árvore de acessibilidade | cada checkbox de nota tem nome "Sidenote N" ou "Margin note" |
| Medida | caracteres por linha no primeiro parágrafo longo, 1280px | 45–75 (atual: 60–69) |
| Imagens | `naturalWidth` de cada `img` | nenhuma 0 |
| Língua | `<html lang>` contra a língua do texto | iguais |
| Borda | HTML público | nenhum `/cdn-cgi/`; console sem violação de CSP |
| Regressão | screenshot de página inteira contra o build anterior | diferenças explicadas |

## 4. Fora do alcance da automação

- WebKit não roda neste ambiente: o recuo das seções (animações guiadas por rolagem, propriedades registradas) é conferido no Safari à mão.
- Leitor de tela real (VoiceOver, NVDA) na home e no guia, uma vez por mudança de pipeline.
- Redirecionamentos e cabeçalhos: só pela instância de Nginx (CLAUDE.md, Testing).

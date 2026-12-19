# Text

O parágrafo e o que vive dentro dele: ênfase, link, código inline, abertura em versaletes, rótulo sem-serifa, algarismos de texto, aviso e subtítulo.

## O autor escreve

Markdown comum; em HTML: `<p class="subtitle">`, `<span class="newthought">`, `<span class="sans">`, `<span class="numeral">`, `<span class="danger">`.

## Regras

- Corpo `type-body` em `text`, na coluna; `space-2` entre parágrafos.
- Link: cor do texto, sublinhado `0.05em` afastado `0.1em`. O texto do link nomeia o destino.
- Código inline `type-code` (1rem em qualquer contexto de texto).
- `.subtitle`: `type-subtitle`, `space-1` em volta; `space-2` antes do parágrafo seguinte.
- `.newthought`: versaletes a 1.2em; marca uma virada sem título.
- `.sans`: `--font-sans`, +0.03em; só rótulos curtos.
- `.numeral`: `oldstyle-nums`.
- `.danger`: `danger`, sempre com palavra que diga que é aviso.
- Número e unidade ficam juntos (o build insere espaço inquebrável).

## Acessibilidade

Cor nunca carrega sentido sozinha. Endereço de e-mail escrito por extenso é publicado ofuscado e continua legível e copiável.

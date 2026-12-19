# ImageQuilt

Pequenos múltiplos: várias vistas do mesmo assunto, lado a lado, para comparação.

## O autor escreve

`<div class="image-quilt fullwidth"><img src alt/>…</div>`.

## Regras

- Grade `repeat(auto-fit, minmax(140px, 1fr))`, vão `space-1`, `space-2` acima e abaixo; com `.fullwidth`, até `fullwidth`.
- Imagens do mesmo tamanho e da mesma escala, senão a comparação mente.

## Acessibilidade

O texto alternativo diz qual vista é ("Network 2 of 4") e em que difere das outras.

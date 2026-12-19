# Lists

Listas não ordenadas, ordenadas, aninhadas e de tarefas, na largura da coluna.

## O autor escreve

`- item`, `1. passo`, recuo de dois ou três espaços para aninhar, `- [x]` / `- [ ]` para tarefas.

## Regras

- `column-list` + `list-indent` = `column`; `type-body`; `space-2` antes e depois; `gap-item` entre itens.
- Aninhe pouco: dois níveis bastam.
- Caixas de tarefa mostram estado; o leitor não marca.

## Acessibilidade

Cada caixa de tarefa vem embrulhada num `<label>` com o texto do item ("Completed task, checked").

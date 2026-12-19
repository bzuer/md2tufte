// The words the build itself writes into a page, in the page's language: a screen
// reader speaks them with the voice <html lang> picks, so English words on a
// Portuguese page would be read as Portuguese. Adding a language is adding its
// entry; a page in one without an entry takes the English words.

const LABELS = {
  en: {
    skip: "Skip to content",
    contents: "Contents",
    sidenote: "Sidenote",
    marginNote: "Margin note",
  },
  pt: {
    skip: "Pular para o conteúdo",
    contents: "Sumário",
    sidenote: "Nota",
    marginNote: "Nota de margem",
  },
};

export function labelsFor(lang) {
  return LABELS[lang.toLowerCase().split("-")[0]] ?? LABELS.en;
}

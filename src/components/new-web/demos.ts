// Demo songs made with the current Suno prompts: Emma in English, Sofía otherwise
export const DEMOS_BY_LANG = {
  en: {
    name: "Emma",
    cuna: { src: "/new-web/demos/cuna-emma.mp3", chorus: ["Sleeeep little Emma", "Moon is holding youuu", "Dream so softly nowww"] },
    edu: { src: "/new-web/demos/educativa-emma.mp3", chorus: ["One two three four five", "Emma count with me", "Clap your hands with me"] },
    jugar: { src: "/new-web/demos/jugar-emma.mp3", chorus: ["Clap clap Emma", "Jump jump Emma", "Moo moo quack quack hey"] },
  },
  es: {
    name: "Sofía",
    cuna: { src: "/new-web/demos/cuna-sofia.mp3", chorus: ["Duerme Sofíaaa", "La luna te cuida", "Duerme mi amooor"] },
    edu: { src: "/new-web/demos/educativa-sofia.mp3", chorus: ["Uno dos tres", "cuatro y cinco", "canta Sofía", "otra vez"] },
    jugar: { src: "/new-web/demos/jugar-sofia.mp3", chorus: ["Palmas palmas ya", "baila Sofía", "chiki chiki pum"] },
  },
};

export type DemoKind = "cuna" | "edu" | "jugar";

export function demosFor(locale: string) {
  return locale === "en" ? DEMOS_BY_LANG.en : DEMOS_BY_LANG.es;
}

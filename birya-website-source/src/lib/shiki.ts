import "server-only";
import { createHighlighter, type Highlighter, type LanguageRegistration, type ThemeRegistration } from "shiki";

const tokenColors = (c: Record<string, string>): ThemeRegistration["tokenColors"] => [
  { settings: { foreground: c.fg } },
  { scope: ["comment", "punctuation.definition.comment"], settings: { foreground: c.comment, fontStyle: "italic" } },
  { scope: ["keyword", "keyword.control", "storage", "storage.type", "storage.modifier"], settings: { foreground: c.keyword } },
  { scope: ["string", "string.quoted", "string.template"], settings: { foreground: c.string } },
  { scope: ["constant.numeric", "constant.language", "constant.character", "constant.other"], settings: { foreground: c.number } },
  { scope: ["entity.name.function", "support.function", "meta.function-call.generic", "variable.function"], settings: { foreground: c.fn } },
  { scope: ["support.type", "entity.name.type", "entity.name.class", "storage.type.object", "support.class"], settings: { foreground: c.type } },
  { scope: ["variable.other.quoted", "support.type.property-name", "meta.object-literal.key", "variable.parameter"], settings: { foreground: c.prop } },
  { scope: ["punctuation", "meta.brace", "keyword.operator", "punctuation.separator"], settings: { foreground: c.punct } },
  { scope: ["entity.name.tag", "markup.heading"], settings: { foreground: c.keyword } },
  { scope: ["entity.other.attribute-name", "variable.language"], settings: { foreground: c.number } },
];

/** BIRYA code themes — quiet, ink-like, with slate keywords. */
export const biryaLight: ThemeRegistration = {
  name: "birya-light",
  type: "light",
  colors: { "editor.background": "#ffffff", "editor.foreground": "#20211f" },
  tokenColors: tokenColors({ fg: "#20211f", comment: "#8e8f89", keyword: "#3d5878", string: "#5c6a4e", number: "#9a5b2e", fn: "#5a4a8a", type: "#2f6466", prop: "#20211f", punct: "#858680" }),
};
export const biryaDark: ThemeRegistration = {
  name: "birya-dark",
  type: "dark",
  colors: { "editor.background": "#1b1c1a", "editor.foreground": "#e6e6e1" },
  tokenColors: tokenColors({ fg: "#e6e6e1", comment: "#74756f", keyword: "#a8bcd8", string: "#b9c9a4", number: "#d9ab84", fn: "#c4b6e6", type: "#8fc1c0", prop: "#e6e6e1", punct: "#8a8b85" }),
};

/** Minimal TextMate grammar for Microsoft AL (Business Central). */
export const alLanguage: LanguageRegistration = {
  name: "al",
  scopeName: "source.al",
  displayName: "AL",
  patterns: [
    { include: "#comments" },
    { include: "#strings" },
    { include: "#numbers" },
    { include: "#objects" },
    { include: "#keywords" },
    { include: "#types" },
    { include: "#calls" },
  ],
  repository: {
    comments: {
      patterns: [
        { name: "comment.line.double-slash.al", match: "//.*$" },
        { name: "comment.block.al", begin: "/\\*", end: "\\*/" },
      ],
    },
    strings: {
      patterns: [
        { name: "string.quoted.single.al", begin: "'", end: "'" },
        { name: "variable.other.quoted.al", begin: '"', end: '"' },
      ],
    },
    numbers: { patterns: [{ name: "constant.numeric.al", match: "\\b\\d+(\\.\\d+)?\\b" }] },
    objects: {
      patterns: [
        {
          name: "storage.type.object.al",
          match:
            "(?i)\\b(table|tableextension|page|pageextension|codeunit|report|query|xmlport|enum|enumextension|interface|permissionset|fields|field|keys|key|layout|area|group|actions|action|repeater|part|dataitem|column)\\b",
        },
      ],
    },
    keywords: {
      patterns: [
        {
          name: "keyword.control.al",
          match:
            "(?i)\\b(begin|end|if|then|else|exit|repeat|until|while|do|for|to|downto|case|of|with|var|local|internal|procedure|trigger|not|and|or|xor|div|mod|true|false|Error|EventSubscriber|IntegrationEvent)\\b",
        },
      ],
    },
    types: {
      patterns: [
        {
          name: "support.type.al",
          match:
            "(?i)\\b(Code|Text|Integer|Decimal|Boolean|Date|DateTime|Guid|Record|JsonObject|JsonArray|JsonToken|HttpClient|HttpResponseMessage|Option|Enum|Blob|BigInteger|ErrorInfo|Label)\\b",
        },
      ],
    },
    calls: { patterns: [{ name: "entity.name.function.al", match: "\\b([A-Za-z_][A-Za-z0-9_]*)(?=\\s*\\()" }] },
  },
};

const LANGS = ["json", "typescript", "tsx", "python", "sql", "dax", "powerquery", "http", "bash", "yaml"] as const;
export type CodeLang = (typeof LANGS)[number] | "al" | "text";

let highlighterPromise: Promise<Highlighter> | null = null;

function getHighlighter() {
  if (!highlighterPromise) {
    highlighterPromise = createHighlighter({ themes: [biryaLight, biryaDark], langs: [...LANGS, alLanguage] });
  }
  return highlighterPromise;
}

export async function highlight(code: string, lang: string) {
  const hl = await getHighlighter();
  const known = hl.getLoadedLanguages().includes(lang);
  return hl.codeToHtml(code, { lang: known ? lang : "text", themes: { light: "birya-light", dark: "birya-dark" }, defaultColor: false });
}

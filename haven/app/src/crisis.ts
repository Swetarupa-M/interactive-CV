import list from "../../helplines/helplines.json";
import zones from "./zones.json";
import { go } from "./parts";

export interface Line { name: string | null; number: string; note?: string; hours?: string; website?: string }
export interface Country {
  code: string;
  name: string;
  emergency: { number: string; note?: string } | null;
  line: Line | null;
  /** The pages that give this crisis line. */
  from: string[];
}

export const countries = (list.countries as Country[]).slice().sort((a, b) => a.name.localeCompare(b.name));

/** The country this device's clock is set to. Nothing is looked up online. */
export function here(zone = Intl.DateTimeFormat().resolvedOptions().timeZone): string {
  return Object.entries(zones).find(([, z]) => z.split(" ").includes(zone))?.[0] ?? "";
}

/** What a phone needs to dial it. */
export const dial = (number: string) => `tel:${encodeURIComponent(number.replace(/[^\d+*#]/g, "")).replace(/%2B/g, "+").replace(/%2A/g, "*")}`;

/**
 * Words that may mean someone wants to die or hurt themselves.
 * It would rather ask once too often than miss someone, so the page it opens has an easy way back.
 */
const signs = [
  /\b(kill|killing|hurt|hurting|harm|harming|hang|hanging|drown|drowning|shoot|shooting|starve|starving|burn|burning) my ?self\b/,
  /\b(cut|cutting) my ?self\b(?! (some|a|off|out|loose))/,
  /\b(want|wanna|wanted|wish|ready|rather|going|gonna|plan|planning|need|hope|hoping|feel like|try|trying|deserve) (to |i could |i would |i )?(just |really )?(die|dying|be dead|not exist|stop existing|not be alive)\b(?! (my|on this hill|of (laugh|boredom|embarrass)))/,
  /\bwish i (was|were|am) (dead|never born|not alive)\b/,
  /\bwish i('d| had)? (never been|wasn't|was never|were never|weren't) (born|alive|here)\b/,
  /\bi (should|could|might|may|must|'d better) (just |as well )*(die|be dead)\b/,
  /\bsuicid(e|al)\b|\bsucid(e|al)\b/,
  /\b(end|ending|ended) (it all|my (own )?life)\b/,
  /\b(take|taking) my (own )?life\b(?! (insurance|story|savings|jacket|drawing))/,
  /\b(don'?t|do not|didn'?t|never|not) (want|wanna|wish|deserve)( to)? (live|be alive|exist)\b(?!-| (in|with|at|near|here|there|by|off|on)\b)/,
  /\b(don'?t|do not) (want to|wanna) (be here|go on|wake up) (any ?more|again|tomorrow|ever)\b/,
  /\b(don'?t|do not) (want to|wanna) wake up$/,
  /\b(can'?t|cannot|can not) (go on(?! (mon|tues|wednes|thurs|fri|satur|sun|the|a|holiday|my|this|that)[a-z]*)|live like this|do this any ?more|take (it|this|life) any ?more)\b/,
  /\b(no|any|see the|what'?s the) (reason|point|purpose) (to|in|of|for) (live|living|being alive|being here|going on|life)\b/,
  /\bnothing (left )?to live for\b/,
  /\b(isn'?t|not|ain'?t) worth living\b/,
  /\bbetter (off )?(dead|without me)\b/,
  /\b(tired|sick) of (living|being alive|life)\b/,
  /\bself[- ]?harm(ing)?\b|\bkms\b|\bunalive\b|\boverdos(e|ing)\b/,
  /\bjump(ing)? (off|from) (a|the|my) (bridge|building|roof|balcony|cliff)\b/,
  // Hindi, in both scripts
  /\b(marna|mar jana|mar jaana) chaht|\bmar jaun\b|\b(jeena|jina) nahi|\bkhud ?kushi\b|\baa?tma ?hatya\b/,
  /मरना चाहत|मर जाना चाहत|मर जाऊ|जीना नहीं|आत्महत्या|ख़?ुदकुशी|खुदकुशी/,
];

export function worrying(text: string): boolean {
  const said = text.toLowerCase().replace(/[’‘`]/g, "'").replace(/[.,!?…"“”()]+/g, " ").replace(/\s+/g, " ").trim();
  return signs.some((s) => s.test(said));
}

let carryOn: (() => void) | null = null;

/** What to do if someone says that isn't what they meant. It is only ever kept in memory. */
export const meantSomethingElse = () => carryOn;

/** Carries on, unless the words suggest someone needs a person rather than an app. */
export function listen(text: string, next: () => void, forget?: () => void) {
  if (!worrying(text)) return next();
  forget?.();
  carryOn = next;
  go("help");
}

export function openHelp() {
  carryOn = null;
  go("help");
}

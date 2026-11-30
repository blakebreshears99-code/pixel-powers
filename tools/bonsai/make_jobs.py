#!/usr/bin/env python3
"""Writes Bonsai's focus-tree jobs into local/bonsai/queue (one job per branch per take).
Usage: python tools/bonsai/make_jobs.py [TAG ...] [--takes 1,2] [--branches eco,mil]
"""
import json
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent.parent
sys.path.insert(0, str(HERE))
from themes import THEMES, BY_TAG  # noqa: E402
from shapes import BRANCHES, IDEOLOGY, EFFECTS, ICONS, SPIRITS, SIZES, branch_slots  # noqa: E402

BOX = ROOT / "local" / "bonsai"
COUNTRIES = json.loads((HERE / "countries.json").read_text(encoding="utf-8"))

SYSTEM = """You write national focus trees for Pixel Powers, a grand strategy game that starts in 1936 (like Hearts of Iron IV).
Everything you write is invented alternate history: made-up movements, programmes, laws, crises, institutions and slogans.
Rules:
- Never name an individual person, real or invented. Name movements, councils, parties, places, ships, programmes.
- No real events after 1936. No atrocities, no massacres, no persecution of any people or faith.
- Be concrete and local: use the country's real places, trades, landscape and traditions.
- Names are 2 to 5 words, vivid and all different. Never use "Focus" or "Path" in a name.
- Texts are exactly one sentence of 12 to 28 words: what is done and why it matters. Plain English, no quotation marks.
- Output only the JSON asked for, filling every slot."""

EFFECT_HELP = {
    "stability": "calmer, more united country", "politics": "more political power", "manpower": "more recruits",
    "industry": "a civilian factory", "arms": "a military factory", "mil_output": "better military production",
    "civ_output": "better civilian production", "research": "faster research", "infrastructure": "roads, rail, ports",
    "construction": "faster building", "tech": "a technology is unlocked",
}
ROLE_HELP = {
    "open": "the opening move of this branch",
    "step": "a step that follows naturally from the slot before it",
    "switch": "THE TURNING POINT: the movement takes power and the government changes",
    "claim": "the country formally claims {claim} - say what is claimed and the pretext (peaceful wording)",
    "join": "the country asks to join the alliance of {patron}",
    "guarantee": "the country guarantees the independence of {friend}",
    "found": "the country founds its own alliance; give it a name in faction_name",
    "invite": "the country invites {friend} into that alliance",
    "war": "the country goes to war with {claim} to take what it claimed (no cruelty, a campaign)",
    "capstone": "the crowning achievement of the path; also give a national spirit (spirit_name, spirit_text, spirit_kind) and the country's new formal name (country_name, at most 5 words)",
    "doctrine": "one of two rival choices of how to defend the country (the two exclude each other, make them clearly different)",
    "meet": "where the strands of this branch come together: a grand programme",
    "crossroads": "THE NATIONAL CROSSROADS: the first focus of the whole tree, the great political question that leads to the four paths",
}
BRANCH_HELP = {
    "eco": "THE ECONOMY BRANCH, three strands growing from one opening. Themes: {eco}.",
    "mil": "THE ARMED FORCES BRANCH: an opening, a choice between two doctrines, then three strands. Themes: {mil}.",
    "dip": "THE CROSSROADS slot x0 and then the DIPLOMACY BRANCH (it works under any government). Themes: {dip}.",
}
NATION_NAME = {"GER": "Germany", "ENG": "Britain", "SOV": "the Soviet Union", "FRA": "France", "USA": "the United States",
               "JAP": "Japan", "ITA": "Italy"}


def country_name(tag):
    if tag in NATION_NAME:
        return NATION_NAME[tag]
    if tag in COUNTRIES:
        n = COUNTRIES[tag]["name"]
        return {"VEN": "Venezuela", "GUA": "Guatemala", "YEM": "Yemen", "XSM": "the Qinghai frontier", "PRC": "the Yan'an base",
                "MEN": "Mengjiang", "AFA": "the Aussa sultanate"}.get(tag, n)
    known = {"NOR": "Norway", "DEN": "Denmark", "BEL": "Belgium", "ARG": "Argentina", "MON": "Mongolia", "CHI": "China",
             "SIA": "Siam", "RAJ": "British India", "TUR": "Turkey", "IRQ": "Iraq", "HOL": "the Netherlands", "AST": "Australia",
             "POR": "Portugal", "MEX": "Mexico", "BRA": "Brazil", "MAN": "Manchukuo", "ENG": "Britain"}
    return known.get(tag, tag)


def slot_line(theme, slot):
    patron_i = {"fas": 0, "dem": 1, "com": 2, "non": 1}
    names = dict(claim=country_name(theme.get("claim")) if theme.get("claim") else "", friend=country_name(theme.get("friend")) if theme.get("friend") else "")
    if theme.get("claim_states") == "greenland":
        names["claim"] = "Greenland from Denmark"
    if theme.get("claim_states") == "british honduras":
        names["claim"] = "British Honduras from Britain"
    names["patron"] = country_name(theme["patron"][patron_i.get(slot.get("branch"), 1)])
    need = ""
    if slot["requires"]:
        need = " after " + " and ".join(slot["requires"])
    if slot["requiresAny"]:
        need += " after any of " + ", ".join(slot["requiresAny"])
    if slot["excludes"]:
        need += " (rival of " + ", ".join(slot["excludes"]) + ")"
    return "- %s%s: %s" % (slot["key"], need, ROLE_HELP[slot["role"]].format(**names))


def schema_for(slots, effects):
    props = {}
    for s in slots:
        p = {"name": {"type": "string", "minLength": 4, "maxLength": 44}, "text": {"type": "string", "minLength": 40, "maxLength": 220},
             "effect": {"type": "string", "enum": effects}, "icon": {"type": "string", "enum": ICONS}}
        if s["role"] == "capstone":
            p.update(spirit_name={"type": "string", "minLength": 4, "maxLength": 36}, spirit_text={"type": "string", "minLength": 30, "maxLength": 180},
                     spirit_kind={"type": "string", "enum": list(SPIRITS)}, country_name={"type": "string", "minLength": 4, "maxLength": 40})
        if s["role"] == "found":
            p["faction_name"] = {"type": "string", "minLength": 6, "maxLength": 36}
        props[s["key"]] = {"type": "object", "properties": p, "required": list(p), "additionalProperties": False}
    return {"type": "object", "properties": props, "required": [s["key"] for s in slots], "additionalProperties": False}


def prompt_for(theme, branch):
    tag = theme["tag"]
    c = COUNTRIES[tag]
    slots = branch_slots(theme, branch)
    for s in slots:
        s["branch"] = branch
    lines = ["COUNTRY: %s (%s). Government in 1936: %s. %s" % (country_name(tag), tag, c["ideology"], theme["setting"]),
             "Places you can use: %s. Capital region: %s. %s" % (", ".join(c["stateNames"]), c["capital"], "It has a coast." if c["coastal"] else "It is landlocked."),
             "Industry: %d civilian and %d military factories (a %s country)." % (c["civ"], c["mil"], "tiny" if c["civ"] + c["mil"] <= 4 else "modest"),
             "", "THE TREE'S FOUR POLITICAL PATHS (only one is ever taken):"]
    for ideology, pid, premise in theme["paths"]:
        lines.append("- %s (%s): %s" % (pid.replace("_", " ").title(), ideology, premise))
    lines.append("")
    if branch in BRANCH_HELP:
        lines.append("NOW WRITE " + BRANCH_HELP[branch].format(**theme))
        effects = EFFECTS[branch]
    else:
        ideology = IDEOLOGY[branch]
        _, pid, premise = next(p for p in theme["paths"] if p[0] == ideology)
        lines.append("NOW WRITE THE PATH '%s' (%s). %s Make it a story with a beginning, a turning point and a goal." % (pid.replace("_", " ").title(), ideology, premise))
        effects = EFFECTS["pol"]
    lines.append("Slots:")
    lines += [slot_line(theme, s) for s in slots]
    lines.append("")
    lines.append("Each slot is {name, text, effect, icon}. effect is what the focus gives: " + "; ".join("%s = %s" % (e, EFFECT_HELP[e]) for e in effects)
                 + ". Choose effects that fit the text and vary them. icon is the picture that fits best (f-ship a ship, f-fist a movement, f-ballot a vote, f-crown a monarch, f-dove peace, f-eye police or secrets, f-chain freedom, f-map territory).")
    lines.append('Style example: {"name": "The Harbour Lights Act", "text": "Every fishing port gets a beacon, a radio mast and a rescue boat, so the winter fleet can work further out than ever.", "effect": "infrastructure", "icon": "f-anchor"}. Do not copy the example.')
    return slots, "\n".join(lines), schema_for(slots, effects)


def job_for(theme, branch, take):
    slots, prompt, schema = prompt_for(theme, branch)
    return {"kind": "focus", "tag": theme["tag"], "branch": branch, "take": take,
            "request": {"messages": [{"role": "system", "content": SYSTEM}, {"role": "user", "content": prompt}],
                        "temperature": 0.7 if take == 1 else 0.9, "max_tokens": 4000, "seed": 1000 * take + len(slots),
                        "chat_template_kwargs": {"enable_thinking": False},
                        "response_format": {"type": "json_schema", "json_schema": {"name": "branch", "schema": schema, "strict": True}}}}


def job_name(theme, branch, take):
    order = [t["tag"] for t in THEMES].index(theme["tag"])
    return "%02d-%d-%s-%d-%s.json" % (order, take, theme["tag"], BRANCHES.index(branch), branch)


def main(argv):
    takes, branches, tags = [1, 2], BRANCHES, []
    it = iter(argv)
    for a in it:
        if a == "--takes":
            takes = [int(x) for x in next(it).split(",")]
        elif a == "--branches":
            branches = next(it).split(",")
        else:
            tags.append(a)
    queue = BOX / "queue"
    queue.mkdir(parents=True, exist_ok=True)
    n = 0
    for theme in THEMES if not tags else [BY_TAG[t] for t in tags]:
        for take in takes:
            for b in branches:
                (queue / job_name(theme, b, take)).write_text(json.dumps(job_for(theme, b, take), ensure_ascii=False, indent=1), encoding="utf-8")
                n += 1
    print("queued %d jobs in %s" % (n, queue))


if __name__ == "__main__":
    main(sys.argv[1:])

#!/usr/bin/env python3
"""Puts a country's tree together from Bonsai's answers: tools/focus/TAG.js (marked altOnly).
Usage: python tools/bonsai/assemble.py TAG [TAG ...]    (prints the tree for reading)
Overrides, if any, in tools/bonsai/fixes.json: {"ICE": {"take": {"fas": 2}, "fas.p3": {"name": "...", "text": "..."}}}
"""
import json
import re
import sys
import unicodedata
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent.parent
sys.path.insert(0, str(HERE))
from themes import BY_TAG  # noqa: E402
from shapes import BRANCHES, IDEOLOGY, ORIGIN, CROSSROADS, SIZES, SPIRITS, ICONS, branch_slots  # noqa: E402
from make_jobs import country_name  # noqa: E402

BOX = ROOT / "local" / "bonsai"
BRANCH_FIELD = {"fas": "political", "dem": "political", "com": "political", "non": "political", "eco": "economy", "mil": "military", "dip": "diplomacy"}
ECO_TECH = ["construction_1", "tools_1", "dispersed_1", "radio", "tools_2", "construction_2"]
MIL_TECH = ["inf_eq_1", "support_wpn_1", "art_1", "aa_1", "at_1", "doc_root", "ftr_1"]
DEFAULT_ICON = {"claim": "f-map", "war": "f-swords", "guarantee": "f-shield", "join": "f-handshake", "found": "f-handshake", "invite": "f-handshake"}
PLACEHOLDER = re.compile(r"\b(focus|path|slot|example|harbour lights act|lorem)\b|[\[\]{}<>]|\b(p\d|e\d|m\d|d\d|x0)\b", re.I)
CLAIM_STATES = {"greenland": ["Greenland"], "british honduras": ["British Honduras"]}


def clean(text):
    text = re.sub(r"\s+", " ", str(text or "")).strip().strip('"').strip()
    return text.replace("’", "'").replace("‘", "'").replace("“", "").replace("”", "").replace("—", " - ").replace("–", "-")


def sentence(text):
    text = clean(text)
    if text and text[-1] not in ".!?":
        text += "."
    return text


def words_of(name):
    return frozenset(w for w in re.findall(r"[a-z]+", name.lower()) if w not in ("the", "a", "an", "of", "and", "for"))


def clash(name, used_names):
    """2: the same name as one already used (give or take "the"), 1: shares two words with one, 0: fine."""
    mine = words_of(name)
    if mine in used_names:
        return 2
    return 1 if any(len(mine & other) >= 2 for other in used_names) else 0


HARSH = re.compile(r"(purg\w+|labou?r camps?|prison camps?|re-?education|expel\w*)", re.I)


def quality(entry, used_names):
    name, text = clean(entry.get("name")), clean(entry.get("text"))
    words = len(text.split())
    score = 10.0
    score -= (0, 4, 8)[clash(name, used_names)]
    if PLACEHOLDER.search(name) or PLACEHOLDER.search(text):
        score -= 6
    if HARSH.search(name + " " + text):
        score -= 9
    if not 2 <= len(name.split()) <= 5:
        score -= 1
    if not 10 <= words <= 30:
        score -= 2
    if len(re.findall(r"[.!?](\s+[A-Z]|$)", text)) > 1:
        score -= 2
    if len(text) >= 218:  # cut off by the length limit
        score -= 4
    return score


def load_takes(tag, branch):
    takes = {}
    for f in sorted((BOX / "done").glob("*-%s-*-%s.json" % (tag, branch))):
        d = json.loads(f.read_text(encoding="utf-8"))
        a = d["answer"]
        takes[d["job"]["take"]] = json.loads(a[a.find("{"):a.rfind("}") + 1])
    return takes


def slug(name):
    s = unicodedata.normalize("NFKD", name).encode("ascii", "ignore").decode().lower()
    s = re.sub(r"[^a-z0-9]+", "_", s).strip("_")
    s = re.sub(r"^(the|a|an)_", "", s)
    return s[:34].rstrip("_") or "focus"


def assemble(tag):
    theme = BY_TAG[tag]
    size = SIZES[theme["size"]]
    fixes = json.loads((HERE / "fixes.json").read_text(encoding="utf-8")).get(tag, {}) if (HERE / "fixes.json").exists() else {}
    prefix = tag.lower() + "_"
    used_names, content, report = set(), {}, []
    for branch in BRANCHES:
        takes = load_takes(tag, branch)
        if not takes:
            raise SystemExit("%s: branch %s has no answer yet" % (tag, branch))
        slots = branch_slots(theme, branch)
        total = {t: sum(quality(d.get(s["key"], {}), used_names) for s in slots) + 0.5 * len({d.get(s["key"], {}).get("effect") for s in slots}) for t, d in takes.items()}
        best = fixes.get("take", {}).get(branch) or max(total, key=total.get)
        report.append("%s take %s (%s)" % (branch, best, ", ".join("%s:%.0f" % kv for kv in sorted(total.items()))))
        for s in slots:
            options = [takes[best].get(s["key"])] + [d.get(s["key"]) for t, d in takes.items() if t != best]
            options = [o for o in options if o]
            entry = options[0]
            if quality(entry, used_names) < 7 and len(options) > 1:
                entry = max(options, key=lambda o: quality(o, used_names))
            entry = dict(entry, **fixes.get("%s.%s" % (branch, s["key"]), {}))
            if clash(clean(entry["name"]), used_names) == 2:
                report.append("DUPLICATE NAME %s.%s: %s" % (branch, s["key"], entry["name"]))
            elif quality(entry, used_names) < 7:
                report.append("WEAK %s.%s: %s - %s" % (branch, s["key"], entry["name"], entry["text"]))
            used_names.add(words_of(clean(entry["name"])))
            content[branch, s["key"]] = entry
    ids, used_ids = {}, set()
    for key, e in content.items():
        base = prefix + slug(clean(e["name"]))
        i, k = base, 2
        while i in used_ids:
            i, k = "%s_%d" % (base, k), k + 1
        used_ids.add(i)
        ids[key] = i
    crossroads = ids["dip", "x0"]
    path_name = {b: next(p[1] for p in theme["paths"] if p[0] == IDEOLOGY[b]) for b in IDEOLOGY}
    path_roots = [ids[b, "p1"] for b in IDEOLOGY]
    budget = {"civ": size["civ"], "infra": size["infra"], "arms": size["arms"]}
    path_budget = {b: {"civ": 1, "mil": 1, "infra": 1} for b in IDEOLOGY}
    techs = {"economy": list(ECO_TECH), "military": list(MIL_TECH)}
    tech_left = {"economy": size["tech"], "military": size["tech"]}
    research_slot = size["slot"]
    counters = {}

    def pick(effect, values):
        counters[effect] = counters.get(effect, 0) + 1
        return values[counters[effect] % len(values)]

    focuses = []
    for branch in BRANCHES:
        for s in branch_slots(theme, branch):
            e = content[branch, s["key"]]
            role = s["role"]
            name = clean(e["name"])
            if s["key"] == "x0":
                x, y = CROSSROADS
            else:
                x, y = ORIGIN[branch][0] + s["x"], ORIGIN[branch][1] + s["y"]
            f = {"id": ids[branch, s["key"]], "name": name, "days": 35 if (len(focuses) % 2) else 70, "x": x, "y": y,
                 "branch": "political" if s["key"] == "x0" else BRANCH_FIELD[branch]}
            if branch in IDEOLOGY:
                f["path"] = path_name[branch]
            req = [ids[branch, r] for r in s["requires"]]
            if branch in IDEOLOGY and s["key"] == "p1":
                req = [crossroads]
                f["excludes"] = [r for r in path_roots if r != f["id"]]
            if s["excludes"]:
                f["excludes"] = [ids[branch, r] for r in s["excludes"]]
            if req:
                f["requires"] = req
            if s["requiresAny"]:
                f["requiresAny"] = [ids[branch, r] for r in s["requiresAny"]]
            depth = y if branch in IDEOLOGY or s["key"] == "x0" else y + 1
            f["year"] = 1936 if depth <= 2 else 1937 if depth <= 3 else 1938 if depth <= 4 else 1939
            if role in ("switch", "capstone", "war", "meet") or s["key"] == "x0":
                f["days"] = 70
            if role == "open":
                f["days"] = 35

            mods, reward, actions = {}, {}, []
            effect = e.get("effect", "stability")
            pool = path_budget.get(branch)

            def build(kind, mod):
                key = {"civ": "civ", "mil": "arms", "infra": "infra"}[kind]
                if pool is not None:
                    if pool[kind] <= 0:
                        return False
                    pool[kind] -= 1
                else:
                    if kind == "mil" and branch == "eco":
                        key = "arms"
                    if budget[key] <= 0:
                        return False
                    budget[key] -= 1
                reward[kind] = 1
                mods.update(mod)
                return True

            if effect == "stability":
                mods["stability"] = pick(effect, [0.03, 0.04])
            elif effect == "politics":
                mods["ppPerDay"] = pick(effect, [0.03, 0.04])
            elif effect == "manpower":
                mods["manpowerRate"] = 0.003
            elif effect == "mil_output":
                mods["milOutput"] = pick(effect, [0.03, 0.04])
            elif effect == "civ_output":
                mods["civOutput"] = pick(effect, [0.03, 0.04])
            elif effect == "research":
                mods["researchSpeed"] = pick(effect, [0.025, 0.03])
                if branch == "eco" and research_slot:
                    research_slot -= 1
                    reward["researchSlot"] = 1
                    f["days"] = 70
            elif effect == "construction":
                mods["civBuild"] = pick(effect, [0.03, 0.04])
            elif effect == "industry":
                if not build("civ", {"civBuild": 0.03}):
                    mods["civOutput"] = 0.035
            elif effect == "arms":
                if not build("mil", {"milOutput": 0.025}):
                    mods["milOutput"] = 0.035
            elif effect == "infrastructure":
                if not build("infra", {"civOutput": 0.025}):
                    mods["civBuild"] = 0.035
            elif effect == "tech":
                mods["researchSpeed"] = 0.025
                group = "military" if branch == "mil" else "economy"
                if tech_left[group] > 0:
                    tech_left[group] -= 1
                    reward["tech"] = [techs[group].pop(0)]

            if role == "switch":
                reward["ideology"] = IDEOLOGY[branch]
            patron = theme["patron"][{"fas": 0, "dem": 1, "com": 2, "non": 1}.get(branch, 1)]
            if role == "claim":
                a = {"type": "claim", "target": theme["claim"]}
                if theme.get("claim_states"):
                    a["states"] = CLAIM_STATES[theme["claim_states"]]
                actions.append(a)
            elif role == "join":
                actions.append({"type": "faction_join", "target": patron})
            elif role == "guarantee":
                actions.append({"type": "guarantee", "target": theme["friend"]})
            elif role == "found":
                actions.append({"type": "faction_create", "name": clean(e.get("faction_name")) or country_name(tag) + " Pact"})
            elif role == "invite":
                actions.append({"type": "faction_invite", "target": theme["friend"]})
            elif role == "war":
                actions.append({"type": "war", "target": theme["claim"]})
                f["year"] = 1939
            elif role == "capstone":
                kind = e.get("spirit_kind") if e.get("spirit_kind") in SPIRITS else "unity"
                reward["spirit"] = {"id": "%sspirit_%s" % (prefix, IDEOLOGY[branch]), "name": clean(e["spirit_name"]), "text": sentence(e["spirit_text"]),
                                    "modifiers": dict(SPIRITS[kind])}
                new_name = clean(e.get("country_name")).rstrip(".")
                if 4 <= len(new_name) <= 40 and new_name[:1].isupper():
                    reward["rename"] = {"name": new_name, "short": BOARD_NAME.get(tag, country_name(tag))}

            if mods:
                f["modifiers"] = mods
            if reward:
                f["reward"] = reward
            if actions:
                f["actions"] = actions
            f["text"] = sentence(e["text"])
            icon = DEFAULT_ICON.get(role) or e.get("icon")
            if icon in ICONS:
                f["icon"] = icon
            focuses.append(f)
    for f in focuses:  # hand fixes to a finished focus, by id
        f.update(fixes.get("id:" + f["id"], {}))
    # a floor for the economy: Bonsai seldom picks factories, so some of its other steps build one too
    eco = [f for f in focuses if f["branch"] == "economy"]
    have = sum(f.get("reward", {}).get("civ", 0) for f in eco)
    for f in eco[2::2] + eco[1::2]:
        if have >= round(size["civ"] * 0.6):
            break
        reward = f.get("reward", {})
        if not any(k in reward for k in ("civ", "mil", "infra", "tech", "researchSlot")):
            f["reward"] = dict(reward, civ=1)
            f["days"] = 70
            have += 1
    army = [f for f in focuses if f["branch"] == "military"]
    have = sum(f.get("reward", {}).get("mil", 0) for f in army)
    for f in army[3::2] + army[4::2]:
        if have >= round(size["arms"] * 0.7):
            break
        reward = f.get("reward", {})
        if not any(k in reward for k in ("civ", "mil", "infra", "tech")):
            f["reward"] = dict(reward, mil=1)
            f["days"] = 70
            have += 1

    out = ("'use strict';\n\n// %s focus tree: invented alternate history, written by Bonsai 2.5 from tools/bonsai (themes, shapes), assembled by\n"
           "// tools/bonsai/assemble.py. altOnly: the computer uses it only in Alternate history.\nmodule.exports = {\n  tag: \"%s\",\n  altOnly: true,\n  focuses: [\n%s\n  ],\n};\n"
           % (country_name(tag), tag, ",\n".join("    " + json.dumps(f, ensure_ascii=False) for f in focuses)))
    (ROOT / "tools" / "focus" / (tag + ".js")).write_text(out, encoding="utf-8", newline="\n")
    return focuses, report


BOARD_NAME = {"VEN": "Venezuela", "GUA": "Guatemala", "YEM": "Yemen", "XSM": "Xibei San Ma", "PRC": "Communist China", "MEN": "Mengjiang", "AFA": "Aussa"}


def show(tag, focuses, report):
    print("== %s: %d focuses | %s" % (tag, len(focuses), " | ".join(report)))
    for f in focuses:
        extra = f.get("reward", {})
        tail = ""
        if extra.get("spirit"):
            tail = "  [spirit %s: %s] -> %s" % (extra["spirit"]["name"], extra["spirit"]["text"], extra.get("rename", {}).get("name", ""))
        if f.get("actions") and f["actions"][0].get("name"):
            tail += "  [faction %s]" % f["actions"][0]["name"]
        print("%s | %s%s" % (f["name"], f["text"], tail))


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    quiet = "--quiet" in sys.argv
    for tag in [a for a in sys.argv[1:] if not a.startswith("--")]:
        focuses, report = assemble(tag)
        if quiet:
            print("== %s: %d focuses | %s" % (tag, len(focuses), " | ".join(report)))
        else:
            show(tag, focuses, report)

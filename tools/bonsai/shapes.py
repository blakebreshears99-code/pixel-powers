# The structure of a new focus tree: which slots each branch has, where they sit, what they need and what they do.
# Bonsai only fills the slots (names, texts, effect choices); make_jobs.py asks, assemble.py puts them together.
# A slot: key, x/y inside its branch, requires, requiresAny, excludes, role.

SIZES = {  # per path, economy, military, diplomacy focuses; factory budgets (economy civ/infra, military mil)
    "I": dict(path=8, eco=12, mil=10, dip=6, civ=7, infra=7, arms=5, tech=3, slot=1),
    "A": dict(path=9, eco=13, mil=11, dip=6, civ=10, infra=8, arms=8, tech=3, slot=1),
    "B": dict(path=8, eco=11, mil=9, dip=4, civ=8, infra=7, arms=6, tech=2, slot=0),
    "C": dict(path=6, eco=9, mil=7, dip=3, civ=6, infra=5, arms=4, tech=2, slot=0),
}
PATH_KEYS = ["fas", "dem", "com", "non"]
BRANCHES = ["dip", "fas", "dem", "com", "non", "eco", "mil"]
# where each branch starts on the board: (x, y)
ORIGIN = {"fas": (0, 1), "dem": (4, 1), "com": (8, 1), "non": (12, 1), "dip": (16, 0), "eco": (20, 0), "mil": (26, 0)}
CROSSROADS = (7, 0)
IDEOLOGY = {"fas": "fascist", "dem": "democratic", "com": "communist", "non": "nonaligned"}


def S(key, x, y, requires=(), any_=(), excludes=(), role="step"):
    return dict(key=key, x=x, y=y, requires=list(requires), requiresAny=list(any_), excludes=list(excludes), role=role)


def path_slots(theme, which):
    """One political path (fas/dem/com/non) of a country."""
    n = SIZES[theme["size"]]["path"]
    fork = which in ("dem", "com")
    friend, claim, patron = theme.get("friend"), theme.get("claim"), theme.get("patron")
    first = {"fas": "claim" if claim else "join", "dem": "guarantee" if friend else "join", "com": "join", "non": "found"}[which]
    second = {"fas": "join" if claim else "step", "dem": "join" if friend else "step", "com": "step",
              "non": "invite" if friend else "step"}[which]
    slots = [S("p1", 1, 0, role="open"),
             S("p2", 0, 1, ["p1"], excludes=["p3"] if fork else []),
             S("p3", 2, 1, ["p1"]),
             S("p4", 1, 2, any_=["p2", "p3"], role="switch")]
    if n == 6:
        slots += [S("p5", 1, 3, ["p4"], role=first), S("p6", 1, 4, ["p5"], role="capstone")]
    elif n == 8:
        slots += [S("p5", 0, 3, ["p4"]), S("p6", 2, 3, ["p4"], role=first),
                  S("p7", 0, 4, ["p5"], role=second),
                  # (a democracy's alliance step may never come for the computer - no joining a war - so either way will do)
                  S("p8", 1, 5, any_=["p7", "p6"], role="capstone") if which == "dem" else S("p8", 1, 5, ["p7", "p6"], role="capstone")]
    else:
        slots += [S("p5", 0, 3, ["p4"]), S("p6", 1, 3, ["p4"]), S("p7", 2, 3, ["p4"], role=first),
                  S("p8", 0, 4, ["p5"], role=second), S("p9", 1, 5, ["p6"], any_=["p8", "p7"], role="capstone")]
    if which == "fas" and claim and theme.get("war") and n >= 8:
        claim_slot = next(s["key"] for s in slots if s["role"] == "claim")
        slots.append(S("p%d" % (n + 1), 2, 5, [claim_slot], role="war"))
    return slots


def chain_slots(prefix, count, roots, top):
    """Three strands (columns 0, 2, 4) below the `top` slot and one slot where they meet; `count` slots in all."""
    slots, ends = list(roots), [top, top, top]
    left = count - len(slots) - 1
    row = max(s["y"] for s in slots) + 1
    k = len(slots) + 1
    while left > 0:
        for c in range(min(3, left)):
            key = prefix + str(k)
            col = (0, 2, 4)[c] if left >= 3 or c else 0
            slots.append(S(key, col, row, [ends[c]]))
            ends[c] = key
            k += 1
        left -= min(3, left)
        row += 1
    meet = [e for e in dict.fromkeys(ends) if e != top]
    slots.append(S(prefix + str(k), 2, row, any_=meet, role="meet"))
    return slots


def eco_slots(theme):
    n = SIZES[theme["size"]]["eco"]
    return chain_slots("e", n, [S("e1", 2, 0, role="open")], "e1")


def mil_slots(theme):
    n = SIZES[theme["size"]]["mil"]
    roots = [S("m1", 2, 0, role="open"),
             S("m2", 1, 1, ["m1"], excludes=["m3"], role="doctrine"),
             S("m3", 3, 1, ["m1"], role="doctrine"),
             S("m4", 2, 2, any_=["m2", "m3"])]
    return chain_slots("m", n, roots, "m4")


def dip_slots(theme):
    n = SIZES[theme["size"]]["dip"]
    slots = [S("x0", None, None, role="crossroads"), S("d1", 1, 0, role="open"), S("d2", 0, 1, ["d1"]), S("d3", 2, 1, ["d1"])]  # (the guarantee is the democratic path's)
    if n >= 4:
        slots.append(S("d4", 1, 2, any_=["d2", "d3"]))
    if n >= 6:
        slots += [S("d5", 0, 2, ["d2"]), S("d6", 1, 3, ["d4"], role="meet")]
    return slots


def branch_slots(theme, branch):
    if branch == "eco":
        return eco_slots(theme)
    if branch == "mil":
        return mil_slots(theme)
    if branch == "dip":
        return dip_slots(theme)
    return path_slots(theme, branch)


EFFECTS = {
    "pol": ["stability", "politics", "manpower", "industry", "arms", "mil_output", "civ_output", "research"],
    "eco": ["industry", "infrastructure", "civ_output", "construction", "research", "tech", "arms", "stability"],
    "mil": ["arms", "mil_output", "manpower", "tech", "research", "stability", "infrastructure"],
    "dip": ["politics", "stability", "civ_output", "research", "infrastructure"],
}
ICONS = ["f-factory", "f-coin", "f-soldier", "f-flask", "f-book", "f-flag", "f-house", "f-handshake", "f-gears", "f-rail", "f-oil",
         "f-steel", "f-mine", "f-ship", "f-sub", "f-anchor", "f-plane", "f-bomber", "f-tank", "f-gun", "f-rifle", "f-fort", "f-radar",
         "f-crown", "f-fist", "f-star", "f-ballot", "f-shield", "f-swords", "f-map", "f-chain", "f-dove", "f-speech", "f-eye"]
SPIRITS = {"unity": {"stability": 0.04, "ppPerDay": 0.03}, "industry": {"civOutput": 0.035, "civBuild": 0.04},
           "war": {"milOutput": 0.04, "manpowerRate": 0.003}, "science": {"researchSpeed": 0.03, "civOutput": 0.025}}

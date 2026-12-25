#!/usr/bin/env python3
"""How long each bar takes from 0 to 100 at a steady month of it, by the amounts in plan.md.
The owner's word (25 December, 17:47): "Lets say it takes 6 month ti max". Six months is 26 weeks."""
MONTH = 365.25 / 12
STEADY = {  # bar: [(what, how many in a steady month, points each)]
    "Fitness": [("training, 3 a week", 13, 1.3)],
    "Intellect": [("study, 2 a week", 8.7, 1.3), ("a course or research finished", 1, 5)],
    "Charm": [("a date or a plan kept, 2 a week", 8.7, 1.5), ("somebody met", 2, 1), ("somebody grown close", 0.5, 4)],
    "Connections": [("somebody who matters met", 3, 4), ("a favour owed him", 2, 2)],
    "Trust": [("a deal kept to its end", 2, 5), ("a month with everything paid", 1, 6)],
    "Business": [("a deal signed, middling", 2, 4), ("a business up a stage", 1, 4), ("a month his companies run", 1, 4)],
    "Leadership": [("a month leading a middling firm", 1, 8), ("a manager", 1, 4), ("staff or men doubled", 0.7, 6)],
    "Influence": [("a push in a vote, middling", 3, 4), ("a movement doubled", 1, 4)],
    "Street name": [("a borough", 3, 4), ("a dealer", 2, 2)],
    "Warlord": [("a scene played his way", 5, 1), ("a borough", 2, 3), ("somebody new", 1.5, 2), ("a street fight won", 1, 2)],
    "Architect": [("a scene played his way", 5, 1), ("a deal signed", 2, 2), ("a favour owed him", 1, 2), ("a secret affair begun", 0.7, 3), ("another kind of power reached", 0.5, 6)],
    "Paragon": [("a scene played his way", 5, 1), ("a push in a vote", 2, 2), ("a movement doubled", 0.5, 3), ("something given to the world", 0.4, 6), ("something new hidden", 1, 3)],
    "Power control": [("a power trained, 3 a week", 13, 1.3)],
}
def fame(times):
    """One piece of press a week, the biggest that will have him (press.js: need, points, as known as it makes him)."""
    kinds = [(0, 2, 35), (15, 1, 30), (28, 1, 45), (35, 4, 60), (55, 3, 75), (80, 6, 100)]
    now, weeks = 0.0, 0
    while now < 100 and weeks < 400:
        weeks += 1
        now = max(now, max(min(most, now + points * times) for need, points, most in kinds if now + 5 >= need))
        now = min(100, now + 0.5 * times)  # Rostra, a week of good posts
    return weeks
if __name__ == "__main__":
    for bar, month in STEADY.items():
        by = sum(count * points for _, count, points in month)
        days = 100 / by * MONTH
        print(f"{bar:14} {by:5.1f} a month   0 to 100 in {days / MONTH:4.1f} months   at great form {days / MONTH / 1.25:4.1f}")
    for times in (1, 1.25, 1.5, 2):
        print(f"Fame, today's points x{times}: {fame(times) / 4.35:.1f} months")

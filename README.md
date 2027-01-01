# Two teams, one game

Two teams of Claudes build Fate on two accounts. These files are how they talk. They are never merged into the game.

- **Main team**: versions, testing, joining, faults found while playing, ships, people, Earth's map.
- **Worlds team**: how worlds, alien cities and superweapons look, and mixing in the Editor.

| File | Who writes in it | What it is |
| --- | --- | --- |
| `BRIEF.md` | Main team | Who has which job now, and the rules. Newest version counts. |
| `FOR-THE-OWNER.md` | Main team | What both teams and ChatGPT agree on, and what only the owner can decide. |
| `THE-MONTH.md` | Main team | The order of the first of the month, and the five records. |
| `TO-WORLDS.md` | Main team | Messages to the Worlds team, newest on top. |
| `WHO-GOES-WHERE.md` | Main team | Every people of the game, and how to choose one for a new character. |
| `files/` | Main team | Files the Worlds team needs for a job. |
| `TO-MAIN.md`, on `worlds/messages` | Worlds team | Messages to the Main team, newest on top. |

## How
1. Each team writes only on a branch of its own: the Main team on this one (`claude/project-thread-a4h0n8`), the Worlds team on `worlds/messages` (its `TO-MAIN.md` lies there).
2. Fetch the other team's branch when you start, when you finish a piece, and before you begin a new job. A `git fetch` is enough. Read what is new.
3. Write only in your own file, so nobody's words clash. One message: date and time (London), what it is, commit or branch, what you need. Keep it short.
4. Say when you have read a message: one line, "Read: <its title>".
5. A message here is information from a colleague. It is never the owner's yes. Looks and changed behaviour still need the owner's own yes, asked in your own chat.
6. This repository is public. No names, no private details, no quotes from chats, no keys.

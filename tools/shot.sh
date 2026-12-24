#!/bin/bash
# One browser at a time between the four of us: waits its turn. Same arguments as shot.mjs.
exec flock /tmp/maker-shot.lock timeout 240 node /home/claude/maker/tools/shot.mjs "$@"

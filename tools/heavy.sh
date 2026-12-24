#!/bin/bash
# One heavy job at a time (Blender bakes, long node runs): bash tools/heavy.sh <command...>
exec flock /tmp/maker-heavy.lock "$@"

#!/usr/bin/env bash
set -euo pipefail

node -e "const v=process.versions.node.split('.').map(Number); if (v[0] < 22 || (v[0] === 22 && v[1] < 13)) { console.error('Node.js 22.13+ is required.'); process.exit(1); }"
npm install
npx expo install react-native-screens react-native-safe-area-context
printf '\nNOMAD is ready. Start it with: npx expo start\n'

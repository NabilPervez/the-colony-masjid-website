#!/usr/bin/env bash
# Downloads every original image from iatcus.org (GoDaddy CDN) into ./images, plus the logo as ./iatc-logo.jpg.
# File extension = the original file's extension, lowercased (the CDN sometimes serves JPEG data under .png names;
# image tools sniff the real format, so that's fine). Prints the real MIME type for reference.
set -euo pipefail; cd "$(dirname "$0")"; mkdir -p images
while IFS='|' read -r name file; do
  [ -z "$name" ] && continue
  ext=$(echo "${file##*.}" | tr 'A-Z' 'a-z')
  if [ "$name" = logo ]; then out="iatc-logo.jpg"; else out="images/$name.$ext"; fi
  curl -fsSL -A "Mozilla/5.0" "https://img1.wsimg.com/isteam/ip/38d690ea-7d31-4ad6-88e1-d40fd3ab0b73/$file" -o "$out"
  echo "ok  $out  ($(file -b --mime-type "$out" 2>/dev/null || echo ?))"
done < image-manifest.txt
echo "Done: $(ls images | wc -l) images + logo"

#!/bin/zsh
# Masters the mix from mix.py (mix.wav) to TARGET LUFS (default -17) with a look-ahead limiter at -1.5 dBFS on the loudest
# clicks, then puts it on the picture as promo/film.mp4. mix.py's own loudnorm would clip a mix this spiky. zsh promo/master.sh [target]
set -e
cd "${0:A:h}"
TARGET=${1:--17}
I=$(ffmpeg -hide_banner -i mix.wav -af ebur128 -f null - 2>&1 | grep -E "^\s+I:" | tail -1 | awk '{print $2}')
G=$(python3 -c "print(round($TARGET - $I, 2))")
ffmpeg -v error -y -i mix.wav -af "volume=${G}dB,alimiter=limit=0.84:attack=2:release=60:level=disabled" -ar 48000 -c:a aac -b:a 256k mix.master.m4a
ffmpeg -v error -y -i film.silent.mp4 -i mix.master.m4a -map 0:v -map 1:a -c copy -shortest film.mp4
echo "gain ${G} dB"
ffmpeg -hide_banner -i film.mp4 -af ebur128=peak=true -f null - 2>&1 | grep -E "^\s+(I|Peak):" | tail -2

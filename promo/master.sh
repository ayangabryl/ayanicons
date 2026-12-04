#!/bin/zsh
# Lifts the finished mix to about -16 LUFS with a light look-ahead limiter on the loudest clicks (most of the film is not touched),
# then puts it on the picture as promo/film.mp4. Run after mix.py: zsh promo/master.sh
set -e
cd "${0:A:h}"
ffmpeg -v error -y -i mix.wav -af "volume=3.6dB,alimiter=limit=0.79:attack=3:release=80:level=disabled:asc=1" -ar 48000 -c:a aac -b:a 256k mix.master.m4a
ffmpeg -v error -y -i film.silent.mp4 -i mix.master.m4a -map 0:v -map 1:a -c copy -shortest film.mp4
ffmpeg -hide_banner -i film.mp4 -af ebur128=peak=true -f null - 2>&1 | grep -E "^\s+(I|Peak):" | tail -2

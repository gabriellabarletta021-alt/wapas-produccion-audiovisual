#!/usr/bin/env bash
# Mezcla las voces de voz/v2 en una sola pista de 24,5 s, cada una en su segundo (los mismos de AUDIOS en animacion-v2.html),
# normalizada a -16 LUFS (nivel recomendado para redes). Uso: bash mezclar-voz.sh
set -e
cd "$(dirname "$0")"
D=voz/v2
ffmpeg -y -loglevel error \
  -i $D/p1.mp3 -i $D/p2.mp3 -i $D/p3.mp3 -i $D/p4.mp3 -i $D/p5.mp3 -i $D/p6.mp3 \
  -filter_complex "[0]adelay=1200|1200[a0];[1]adelay=3450|3450[a1];[2]adelay=6950|6950[a2];[3]adelay=10900|10900[a3];[4]adelay=16500|16500[a4];[5]adelay=19700|19700[a5];[a0][a1][a2][a3][a4][a5]amix=inputs=6:normalize=0,apad=whole_dur=24.5,loudnorm=I=-16:TP=-1.5:LRA=11,aresample=48000" \
  -ac 2 -t 24.5 $D/mezcla.wav
echo "listo: $D/mezcla.wav"

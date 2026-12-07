#!/usr/bin/env bash
# Soundtrack for trailer-nb.mp4 / trailer-en.mp4 (48 s), generated with ffmpeg only: no samples,
# nothing downloaded. The intro is silent by design (the app autoplays it muted).
#   ./audio.sh <out.m4a>
# Layers:
#   drone      low D drone + brown-noise room tone, swelling into the reveal, handing over to the chord
#   heartbeat  60 bpm from 1 s; quickens from the poker face (27.6 s) through the vote to ~114 bpm and stops dead on the seal
#              (35.2 s); returns slow under "Og rommet? / And the room?" (38.3-43.5 s)
#   hits       a soft low hit on every caption change
#   paper      pencil scratch while Markus writes (9.9-13.2 s, quieter for the others), a tear per notebook
#              page, a rustle per fold, post and strip, a rattle while the box is shaken, a wooden slide per voting token
#   klubbeslag the seal "Vedtatt" lands with a deep thud and a wood knock (35.2 s)
#   chord      resolving D major on the end card (44.3 s)
# Loudness-normalised to about -18 LUFS, true peak <= -2 dBTP, 2 s fade in and out.
set -euo pipefail
OUT="${1:-trailer-audio.m4a}"
DUR=48
SR=48000
SEAL=35.2

HEART="st(0,if(lt(t,27.6),t-1,if(lt(t,${SEAL}),26.6+(t-27.6)+0.0592*(t-27.6)*(t-27.6),t-38.3)));\
st(1,if(between(t,27.6,${SEAL}),1+0.118*(t-27.6),1));\
st(2,(ld(0)-floor(ld(0)))/ld(1));\
st(3,ld(2)-0.27);\
(gte(t,1)*lt(t,${SEAL}-0.02)+between(t,38.3,43.5))*if(lt(t,27.6),0.55,if(lt(t,${SEAL}),0.95,0.5))*\
(exp(-ld(2)*26)*sin(2*PI*52*ld(2))+0.3*exp(-ld(2)*45)*sin(2*PI*118*ld(2))+gte(ld(3),0)*0.65*(exp(-ld(3)*30)*sin(2*PI*62*ld(3))+0.3*exp(-ld(3)*50)*sin(2*PI*130*ld(3))))"

DRONE="(0.34*sin(2*PI*36.71*t)+0.28*sin(2*PI*73.42*t)+0.16*sin(2*PI*73.9*t)+0.14*sin(2*PI*110*t)*(0.6+0.4*sin(2*PI*0.13*t))+0.04*sin(2*PI*220.4*t)*(0.5+0.5*sin(2*PI*0.07*t)))\
*(1+0.3*clip((t-27.6)/4,0,1)-0.25*clip((t-36)/2,0,1))*(1-0.9*clip((t-43.6)/1.4,0,1))"

HITS="0"
for T in 0.5 4.4 7.7 9.9 13.8 17.4 21.7 25.1 27.7 29.6 34.4 38.3 39.3; do
  HITS+="+gte(t,$T)*(1-exp(-(t-$T)*180))*exp(-(t-$T)*3.2)*(sin(2*PI*46*(t-$T))+0.35*sin(2*PI*92*(t-$T))*exp(-(t-$T)*6))"
done

# klubbeslag: deep thump + short wood knock
THUD="gte(t,${SEAL})*(1-exp(-(t-${SEAL})*300))*(1.2*exp(-(t-${SEAL})*8)*sin(2*PI*(48*(t-${SEAL})+6*(1-exp(-(t-${SEAL})*20))))+0.5*exp(-(t-${SEAL})*45)*sin(2*PI*196*(t-${SEAL}))+0.25*exp(-(t-${SEAL})*60)*sin(2*PI*431*(t-${SEAL})))"

CHORD="gte(t,44.3)*(1-exp(-(t-44.3)*1.4))*exp(-(t-44.3)*0.22)*(0.25*sin(2*PI*146.83*t)+0.2*sin(2*PI*185.0*t)+0.2*sin(2*PI*220*t)+0.12*sin(2*PI*293.66*t)+0.05*sin(2*PI*440*t))"

# envelopes for the noise layers (evaluated per audio frame)
SCRATCH="between(t,9.9,13.2)*(0.35+0.65*abs(sin(t*23)*sin(t*7.1)))+between(t,13.5,16.8)*0.3*(0.4+0.6*abs(sin(t*19)))"
RUSTLE="0"
for T in 17.25 17.6 18.1 18.6 19.1 19.5 21.8 22.42 23.04 23.66 24.28; do RUSTLE+="+gte(t,$T)*exp(-(t-$T)*7)"; done
# a page torn off its spiral pad: a short bright rip
TEAR="0"
for T in 13.35 16.98 17.48 17.98 18.48 18.88; do TEAR+="+between(t,$T,$T+0.28)*(0.4+0.6*abs(sin((t-$T)*140)))*(1-(t-$T)/0.28)"; done
RATTLE="between(t,20.4,21.4)*pow(abs(sin(t*29)),4)"
SLIDE="0"
for T in 29.9 30.7 31.5; do SLIDE+="+between(t,$T,$T+0.7)*(1-(t-$T)/0.7)"; done
KNOCK="between(t,${SEAL},${SEAL}+0.4)*exp(-(t-${SEAL})*22)"

ffmpeg -hide_banner -loglevel error -y \
  -f lavfi -i "aevalsrc='${DRONE}':s=${SR}:d=${DUR}" \
  -f lavfi -i "anoisesrc=color=brown:amplitude=0.5:seed=7:r=${SR}:d=${DUR}" \
  -f lavfi -i "aevalsrc='${HEART}':s=${SR}:d=${DUR}" \
  -f lavfi -i "aevalsrc='${HITS}':s=${SR}:d=${DUR}" \
  -f lavfi -i "aevalsrc='${CHORD}':s=${SR}:d=${DUR}" \
  -f lavfi -i "aevalsrc='${THUD}':s=${SR}:d=${DUR}" \
  -f lavfi -i "anoisesrc=color=white:amplitude=0.6:seed=11:r=${SR}:d=${DUR}" \
  -filter_complex "\
[0]volume=0.55[dr];\
[1]lowpass=f=170,highpass=f=30,volume=0.22[ns];\
[2]lowpass=f=400,volume=1.1[hb];\
[3]lowpass=f=300,volume=0.7,aecho=0.8:0.6:70|140:0.25|0.12[hit];\
[4]volume=1.5,aecho=0.8:0.7:90|180:0.3|0.18[ch];\
[5]volume=1.3,aecho=0.8:0.5:60|130:0.3|0.15[th];\
[6]asplit=6[w1][w2][w3][w4][w5][w6];\
[w1]bandpass=f=3000:width_type=h:w=2600,volume='${SCRATCH}':eval=frame,volume=0.16[scr];\
[w2]bandpass=f=1800:width_type=h:w=2400,volume='${RUSTLE}':eval=frame,volume=0.22[rus];\
[w3]bandpass=f=1100:width_type=h:w=1400,volume='${RATTLE}':eval=frame,volume=0.3[rat];\
[w4]lowpass=f=900,highpass=f=200,volume='${SLIDE}':eval=frame,volume=0.35[sld];\
[w5]lowpass=f=1500,volume='${KNOCK}':eval=frame,volume=0.6[kn];\
[w6]highpass=f=2500,volume='${TEAR}':eval=frame,volume=0.2[tr];\
[dr][ns][hb][hit][ch][th][scr][rus][rat][sld][kn][tr]amix=inputs=12:normalize=0,highpass=f=25,\
loudnorm=I=-18:TP=-2:LRA=11,aresample=${SR},\
afade=t=in:st=0:d=2,afade=t=out:st=$((DUR-2)):d=2,\
aformat=channel_layouts=stereo[out]" \
  -map "[out]" -t ${DUR} -c:a aac -b:a 160k "$OUT"
echo "wrote $OUT"

#!/usr/bin/env bash
# Soundtrack for trailer.mp4, generated with ffmpeg only (no samples, nothing downloaded).
#   ./audio.sh <out.m4a>
# Layers: low D drone + brown-noise room tone, a heartbeat that quickens from the "54%" beat (25.5 s),
# a soft low hit on every caption change, and a resolving D-major chord on the end card (30.6 s).
# Loudness-normalised to about -18 LUFS, true peak <= -2 dBTP, 2 s fade in and out.
set -euo pipefail
OUT="${1:-trailer-audio.m4a}"
DUR=36
SR=48000

# Heartbeat: phase runs at 1 Hz, then accelerates linearly (1 -> ~1.8 Hz) from 25.5 s; stops at 30.3 s.
HEART="st(0,if(lt(t,25.5),t-1,24.5+(t-25.5)+0.089*(t-25.5)*(t-25.5)));\
st(1,if(lt(t,25.5),1,1+0.178*(t-25.5)));\
st(2,(ld(0)-floor(ld(0)))/ld(1));\
st(3,ld(2)-0.27);\
gte(t,1)*lt(t,30.3)*if(lt(t,25.5),0.55,0.9)*(exp(-ld(2)*26)*sin(2*PI*52*ld(2))+0.3*exp(-ld(2)*45)*sin(2*PI*118*ld(2))+gte(ld(3),0)*0.65*(exp(-ld(3)*30)*sin(2*PI*62*ld(3))+0.3*exp(-ld(3)*50)*sin(2*PI*130*ld(3))))"

# Drone: sub D, D2 with a slow beating partner, A2 with tremolo. Swells into the last shot, then hands
# over to the chord.
DRONE="(0.34*sin(2*PI*36.71*t)+0.28*sin(2*PI*73.42*t)+0.16*sin(2*PI*73.9*t)+0.14*sin(2*PI*110*t)*(0.6+0.4*sin(2*PI*0.13*t))+0.04*sin(2*PI*220.4*t)*(0.5+0.5*sin(2*PI*0.07*t)))\
*(1+0.3*clip((t-25)/2,0,1))*(1-0.9*clip((t-30.3)/1.4,0,1))"

# Low hits on each caption change (trailer timeline).
HITS=""
for T in 0.5 4.4 10.4 15.4 20.4 25.4 26.9; do
  HITS+="+gte(t,$T)*(1-exp(-(t-$T)*180))*exp(-(t-$T)*3.2)*(sin(2*PI*46*(t-$T))+0.35*sin(2*PI*92*(t-$T))*exp(-(t-$T)*6))"
done
HITS="0${HITS}"

# Resolving chord on the end card: D3 F#3 A3 D4 (+A4 shimmer), slow attack, long tail.
CHORD="gte(t,30.6)*(1-exp(-(t-30.6)*1.4))*exp(-(t-30.6)*0.22)*(0.25*sin(2*PI*146.83*t)+0.2*sin(2*PI*185.0*t)+0.2*sin(2*PI*220*t)+0.12*sin(2*PI*293.66*t)+0.05*sin(2*PI*440*t))"

ffmpeg -hide_banner -loglevel error -y \
  -f lavfi -i "aevalsrc='${DRONE}':s=${SR}:d=${DUR}" \
  -f lavfi -i "anoisesrc=color=brown:amplitude=0.5:seed=7:r=${SR}:d=${DUR}" \
  -f lavfi -i "aevalsrc='${HEART}':s=${SR}:d=${DUR}" \
  -f lavfi -i "aevalsrc='${HITS}':s=${SR}:d=${DUR}" \
  -f lavfi -i "aevalsrc='${CHORD}':s=${SR}:d=${DUR}" \
  -filter_complex "\
[0]volume=0.55[dr];\
[1]lowpass=f=170,highpass=f=30,volume=0.22[ns];\
[2]lowpass=f=400,volume=1.1[hb];\
[3]lowpass=f=300,volume=0.7,aecho=0.8:0.6:70|140:0.25|0.12[hit];\
[4]volume=1.5,aecho=0.8:0.7:90|180:0.3|0.18[ch];\
[dr][ns][hb][hit][ch]amix=inputs=5:normalize=0,highpass=f=25,\
loudnorm=I=-18:TP=-2:LRA=11,aresample=${SR},\
afade=t=in:st=0:d=2,afade=t=out:st=$((DUR-2)):d=2,\
aformat=channel_layouts=stereo[out]" \
  -map "[out]" -t ${DUR} -c:a aac -b:a 160k "$OUT"
echo "wrote $OUT"

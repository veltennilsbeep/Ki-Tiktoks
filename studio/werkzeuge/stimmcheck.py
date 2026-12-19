# Stimm-Check (Tier-Doku, Nils 18.12.): Tonhöhe/Unruhe eines Voice-overs messen. Ruhig = f0-Median ~105-115 Hz, Streuung <= 6 Halbtöne, p90 <= 170 Hz.
# python3 studio/werkzeuge/stimmcheck.py take_a.mp3 take_b.mp3  (braucht pip install --break-system-packages librosa)
import librosa, numpy as np, sys
for f in sys.argv[1:]:
    y,sr=librosa.load(f,sr=22050,mono=True)
    c=librosa.feature.spectral_centroid(y=y,sr=sr)[0]; rms=librosa.feature.rms(y=y)[0]; m=rms>0.02
    f0,v,_=librosa.pyin(y,fmin=60,fmax=400,sr=sr,frame_length=1024)
    f0=f0[~np.isnan(f0)]
    print(f, 'centroid %.0f'%np.median(c[m]), 'f0 med %.0f'%np.median(f0), 'f0 std(st) %.2f'%np.std(12*np.log2(f0/np.median(f0))), 'f0 p90 %.0f'%np.percentile(f0,90))

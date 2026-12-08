import numpy as np, wave
SR=44100; D=120; t=np.arange(SR*D)/SR
rng=np.random.default_rng(1)
def note(f,t0,dur,amp,atk=2.5,rel=3.0):
    n=np.zeros_like(t); i0=int(t0*SR); i1=min(len(t),int((t0+dur+rel)*SR)); tt=t[i0:i1]-t0
    env=np.minimum(1,tt/atk)*np.where(tt<dur,1,np.exp(-(tt-dur)/(rel/4)))
    sig=np.zeros_like(tt)
    for h,a in ((1,1),(2,.35),(3,.18),(4,.08)):
        for det in (-0.6,0,0.6):
            sig+=a*np.sin(2*np.pi*(f*h+det)*tt+rng.uniform(0,6))
    n[i0:i1]=sig*env*amp/9; return n
hz=lambda m:440*2**((m-69)/12)
chords=[[57,60,64,69],[53,57,60,65],[48,52,55,60],[55,59,62,67]]  # Am F C G
out=np.zeros_like(t)
for k,s0 in enumerate(range(0,120,8)):
    ch=chords[k%4]; lvl=0.5+0.5*min(1,s0/60)
    if s0>=88: lvl*=1.25
    for m in ch: out+=note(hz(m),s0,8,0.5*lvl)
    out+=note(hz(ch[0]-24),s0,8,0.55*lvl,atk=3)
# bell pulse every 4 s, rising
for k,s0 in enumerate(np.arange(6,116,4.0)):
    m=[81,84,88,76][k%4]; i0=int(s0*SR); tt=t[i0:i0+SR*3]-s0
    b=sum(a*np.sin(2*np.pi*hz(m)*r*tt) for r,a in ((1,1),(2.01,.4),(3.2,.2)))*np.exp(-tt*1.6)
    out[i0:i0+len(tt)]+=b*0.10*(0.4+min(1,s0/70))
# soft noise "sea" bed
nz=rng.normal(size=len(t)); k=np.ones(400)/400; sea=np.convolve(nz,k,'same'); sea=np.convolve(sea,k,'same')
out+=sea*18*(0.5+0.5*np.sin(2*np.pi*t/9))*0.12
out*=np.minimum(1,t/3)*np.minimum(1,(D-t)/4)
out/=np.abs(out).max()*1.15
L=out; R=np.roll(out,int(0.012*SR))
st=np.stack([L,R],1); pcm=(st*32767).astype('<i2')
w=wave.open('tr/music.wav','wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes()); w.close()
print('ok')

import subprocess, os
B='/tmp/claude-0/s/764804554186/scratchpad/b'; T='/tmp/claude-0/s/764804554186/scratchpad/tr'
F='/usr/share/fonts/opentype/inter/Inter-Bold.otf'
GOLD='0xf6c453'
def run(a): subprocess.run(['ffmpeg','-y','-loglevel','error']+a,check=True)
def txt(text,D,size=46,y='h*0.80',color='white',t0=0.8,font=F):
    text=text.replace("'","’").replace(':','\\:')
    al=f"min(1,max(0,(t-{t0})/0.7))*min(1,max(0,({D}-0.8-t)/0.6))"
    return (f"drawtext=fontfile={font}:text='{text}':fontcolor={color}:fontsize={size}:x=(w-tw)/2:y={y}:"
            f"box=1:boxcolor=black@0.35:boxborderw=16:shadowcolor=black:shadowx=2:shadowy=2:alpha='{al}'")
def fades(D): return f"fade=t=in:st=0:d=0.6,fade=t=out:st={D-0.6}:d=0.6"
def still(name,img,D,caps,z0=1.0,z1=1.3,fx=0.5,fy=0.5,fx1=None,fy1=None):
    fx1=fx if fx1 is None else fx1; fy1=fy if fy1 is None else fy1
    n=int(D*24)
    zp=(f"zoompan=z='{z0}+({z1}-{z0})*on/{n}':x='(iw-iw/zoom)*({fx}+({fx1}-{fx})*on/{n})':"
        f"y='(ih-ih/zoom)*({fy}+({fy1}-{fy})*on/{n})':d={n}:s=1280x720:fps=24")
    vf=f"scale=2560:-2,{zp},"+",".join(txt(*c) if isinstance(c,tuple) else c for c in caps)+","+fades(D)+",format=yuv420p"
    run(['-loop','1','-i',img,'-vf',vf,'-t',str(D),'-r','24','-c:v','libx264','-crf','17',f'{T}/{name}.mp4'])
def frames(name,D,caps):
    vf=",".join(txt(*c) for c in caps)+","+fades(D)+",format=yuv420p"
    run(['-framerate','24','-i',f'{B}/frames/f_%04d.png','-vf',vf,'-t',str(D),'-c:v','libx264','-crf','17',f'{T}/{name}.mp4'])
D=lambda s:s
still('s01',f'{B}/shot_wide.png',9,[('1979.',9,92,'h*0.42','white',1.2)],1.0,1.25,0.5,0.45)
still('s02',f'{B}/shot_low.png',8,[('A lighthouse keeper vanished.',8)],1.0,1.2,0.5,0.4)
still('s03',f'{B}/test.png',9,[('No body. No note. No reason.',9)],1.0,1.35,0.5,0.5,0.62,0.78)
frames('s04',7,[('Forty years later, the walls remember.',7)])
still('s05',f'{B}/interior.png',9,[("His room is exactly as he left it.",9)],1.0,1.25,0.5,0.55,0.62,0.6)
still('s06',f'{B}/icon.png',9,[('Merrowite. It holds light. And time.',9,46,'h*0.80',GOLD)],1.0,1.5,0.5,0.6,0.62,0.66)
still('s07',f'{B}/shot_lamp.png',8,[('Turn the dial. See the past.',8)],1.0,1.2,0.5,0.5)
# gameplay
vid=[f for f in os.listdir('/tmp/claude-0/s/764804554186/scratchpad/vid')][0]
caps=[("Drag the Lens. Find the traces.",24,40,'h*0.07','white',1.0),]
def gp_txt(text,a,b,col='white'):
    text=text.replace("'","’")
    return (f"drawtext=fontfile={F}:text='{text}':fontcolor={col}:fontsize=42:x=(w-tw)/2:y=h*0.06:box=1:boxcolor=black@0.5:boxborderw=14:"
            f"enable='between(t,{a},{b})':alpha='min(1,(t-{a})/0.5)*min(1,({b}-t)/0.5)'")
fc=(f"[1:v]scale=1280:720,boxblur=24,eq=brightness=-0.25[bg];[0:v]scale=-2:720[fg];[bg][fg]overlay=(W-w)/2:0,"
    +gp_txt('Drag the Lens. Find the traces.',1,8)+","+gp_txt('Dial through time. Solve the puzzles.',9,16)+","+gp_txt('Earn up to three beams a day.',17,23.5,GOLD)
    +f",{fades(24)},format=yuv420p[v]")
run(['-i',f'/tmp/claude-0/s/764804554186/scratchpad/vid/{vid}','-loop','1','-i',f'{B}/shot_wide.png','-filter_complex',fc,'-map','[v]','-t','24','-r','24','-c:v','libx264','-crf','17',f'{T}/s08.mp4'])
still('s09',f'{B}/test.png',9,[('30 days. 80 puzzles. One truth.',9)],1.25,1.0,0.5,0.4)
still('s10',f'{B}/icon.png',7,[('A new case every day.',7)],1.0,1.15,0.5,0.5)
frames('s11',7,[('Will you bring the light back?',7,46,'h*0.80',GOLD)])
# end card
n=14*24
vf=(f"scale=2560:-2,zoompan=z='1.0+0.1*on/{n}':x='(iw-iw/zoom)/2':y='(ih-ih/zoom)*0.4':d={n}:s=1280x720:fps=24,"
    +txt('A F T E R L I G H T',14,96,'h*0.12','white',1.0)+","+txt('A daily mystery for Reddit',14,38,'h*0.84',GOLD,2.5).replace(f'({14}-0.8-t)/0.6','(14-0.8-t)/0.6')
    +f",fade=t=in:st=0:d=0.6,fade=t=out:st=12:d=2,format=yuv420p")
run(['-loop','1','-i',f'{B}/test.png','-vf',vf,'-t','14','-r','24','-c:v','libx264','-crf','17',f'{T}/s12.mp4'])
open(f'{T}/list.txt','w').write(''.join(f"file 's{i:02d}.mp4'\n" for i in range(1,13)))
run(['-f','concat','-safe','0','-i',f'{T}/list.txt','-i',f'{T}/music.wav','-map','0:v','-map','1:a','-c:v','copy','-c:a','aac','-b:a','160k','-shortest',f'{T}/trailer_2min.mp4'])
print('built')

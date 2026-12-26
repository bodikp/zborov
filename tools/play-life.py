"""Play a Life capture in Chromium, logging browser timings and frames for review."""
import argparse
import base64
from fractions import Fraction
import hashlib
import json
from pathlib import Path
import shutil
import subprocess

from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('clip', type=Path)
parser.add_argument('out', type=Path)
parser.add_argument('--rate', type=float, default=1., choices=(1., .25))
parser.add_argument('--start', type=float, default=0., help='First media time in seconds')
parser.add_argument('--end', type=float, help='Stop before this media time in seconds')
parser.add_argument('--width', type=int, default=224, help='Width of each thumbnail, or 0 for timings only')
args = parser.parse_args()
args.out.mkdir(parents=True, exist_ok=True)
if not 0 <= args.width <= 512 or any(args.out.iterdir()):
    parser.error('Use a fresh output directory and a width between 0 and 512')
v = args.clip.resolve()
metadata = json.loads(subprocess.check_output([
    'ffprobe', '-loglevel', 'error', '-select_streams', 'v:0', '-show_entries',
    'stream=nb_frames,r_frame_rate,width,height,duration', '-of', 'json', str(v)
]))['streams'][0]
fps = float(Fraction(metadata['r_frame_rate']))
count = int(metadata['nb_frames'])
if not 0 <= args.start < (args.end if args.end is not None else count/fps) <= count/fps + 1e-5:
    parser.error('Choose a nonempty interval within the clip')
end = count / fps if args.end is None else args.end
expected = [i for i in range(count) if args.start - 1e-5 <= i/fps < end - 1e-5]
if not expected:
    parser.error('The chosen interval contains no frames')
manifest = json.loads(v.with_suffix('.json').read_text())
if (manifest['cycles'] != 2 or count != 2 * len(manifest['frames'])
        or manifest['size'] != [metadata['width'], metadata['height']]
        or any(abs(f * fps - i * manifest['fps']) > 1e-5 for i, f in enumerate(manifest['frames']))):
    parser.error('Expected a two-cycle MP4 and matching capture-life manifest')
content = v.read_bytes()

# Capture the video surface in the presentation callback. Export the sheets
# after playback to keep JPEG compression out of the timed interval.
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=shutil.which('chromium'), args=[
        '--disable-background-timer-throttling', '--disable-renderer-backgrounding',
        '--disable-backgrounding-occluded-windows', '--autoplay-policy=no-user-gesture-required'])
    page = browser.new_page(viewport={'width': max(metadata['width'], 800), 'height': max(metadata['height'], 600)})
    data = base64.b64encode(content).decode()
    result = page.evaluate("""async ({data,rate,start,end,width,fps,first,last})=>{
        document.body.innerHTML='';
        const video=document.createElement('video');
        document.body.appendChild(video);
        video.muted=true;
        video.defaultPlaybackRate=rate;video.playbackRate=rate;
        video.controls=false;
        const frames=[],sheets=[];
        let lastSheet=-1;
        let h,ctx,canvas;
        const origin=performance.now();
        function render(now, m){
            const i=Math.round(m.mediaTime*fps);
            // Compare frame indices. A rounded browser timestamp can be
            // just below an exclusive end such as 550/30 seconds.
            if(first<=i && i<=last){
                frames.push({i,media:m.mediaTime,count:m.presentedFrames,callback:now-origin,
                    presentation:m.presentationTime-origin,display:m.expectedDisplayTime-origin});
                if(width){
                    const sheet=Math.floor((frames.length-1)/36);
                    if(sheet!==lastSheet){
                        if(canvas)sheets.push(canvas);
                        h=Math.round(width*video.videoHeight/video.videoWidth);
                        canvas=document.createElement("canvas");
                        canvas.width=width*6;canvas.height=h*6;
                        ctx=canvas.getContext('2d',{alpha:false});
                        lastSheet=sheet;
                    }
                    let n=(frames.length-1)%36;
                    ctx.drawImage(video,(n%6)*width,Math.floor(n/6)*h,width,h);
                }
            }
            video.requestVideoFrameCallback(render);
        }
        video.requestVideoFrameCallback(render);
        await new Promise((ok,no)=>{
            video.onloadedmetadata=ok;
            video.onerror=()=>no(new Error(video.error.message));
            const bytes=Uint8Array.from(atob(data), c=>c.charCodeAt(0));
            video.src=URL.createObjectURL(new Blob([bytes], {type:"video/mp4"}));
        });
        if(start>0)await new Promise(ok=>{video.onseeked=ok;video.currentTime=start;});
        if(video.readyState<3)await new Promise(ok=>video.oncanplay=ok);
        await new Promise(ok=>setTimeout(ok,100));
        video.playbackRate=rate;
        const done = new Promise(ok=>{video.onended=ok;
            function check(){if(end!==null && video.currentTime>=end){video.pause();ok()}else if(!video.ended)requestAnimationFrame(check)}
            requestAnimationFrame(check);
        });
        const begin=performance.now();
        await video.play();await done;
        const elapsed=(performance.now()-begin)/1000;
        await new Promise(ok=>setTimeout(ok,80));
        if(canvas)sheets.push(canvas);
        const q=video.getVideoPlaybackQuality();
        return {rate:video.playbackRate,start,end,elapsed,duration:video.duration,total:q.totalVideoFrames,dropped:q.droppedVideoFrames,frames,
            sheets:sheets.map(s=>s.toDataURL("image/jpeg",0.94).split(",")[1])};
    }""", {'data': data, 'rate': args.rate, 'start': args.start, 'end': args.end, 'width': args.width, 'fps': fps,
           'first': expected[0], 'last': expected[-1]})
    browser.close()
for i, data in enumerate(result.pop('sheets')):
    (args.out / f'{i:03}.jpg').write_bytes(base64.b64decode(data))
indices = [f['i'] for f in result['frames']]
result.update(clip=v.name, sha256=hashlib.sha256(content).hexdigest(), fps=fps,
              callbacks=len(indices), missing=sorted(set(expected)-set(indices)), ordered=indices == expected)
(args.out / 'timing.json').write_text(json.dumps(result, indent=2))
print({k: v for k, v in result.items() if k != 'frames'})

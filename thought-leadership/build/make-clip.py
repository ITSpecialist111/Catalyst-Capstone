"""Render the Dragon's Den excerpt: 20 seconds of Graham on camera at the final of the EMEA Dragon's Den AI Agent
Challenge, in his own words, with a name card for the first seconds. Blueprint palette, Bahnschrift.
Usage: python make-clip.py <recording.mp4> <out.mp4> [poster.jpg]

Only 13:35.72 to 13:55.30 is used: Graham alone on camera from cut to cut. Passages in which he describes Morgan's
approval controls or safeguards (14:20 to 14:41, 16:16 to 16:37) are left out on purpose; see ../media/README.md."""
import subprocess, sys, os

src, out = sys.argv[1], sys.argv[2]
poster = sys.argv[3] if len(sys.argv) > 3 else None
FONT = "C\\:/Windows/Fonts/bahnschrift.ttf"
A0, A1 = 815.72, 835.30            # camera cut to camera cut; speech starts at 815.76 and ends at 835.00
LEN = round(A1 - A0, 2)
POSTER_T = 827.36                  # 13:47.36, inside the excerpt: calm, mouth closed, towards the camera
# The right 3.4% of the frame shows the edge of the presentation screen; crop it and keep 16:9.
CROP = "crop=1854:1042:0:19,scale=1280:720:flags=lanczos,setsar=1"

texts = {"lt1.txt": "Graham Hosking", "lt2.txt": "EMEA Dragon\u2019s Den AI Agent Challenge \u00b7 the final"}
for k, v in texts.items():
    open(k, "w", encoding="utf-8", newline="\n").write(v)

def fade(a, b, f=0.3):
    return f"if(lt(t,{a}),0,if(lt(t,{a + f}),(t-{a})/{f},if(lt(t,{b - f}),1,if(lt(t,{b}),({b}-t)/{f},0))))"

def dt(textfile, x, y, size, color, a, b):
    return (f"drawtext=fontfile='{FONT}':textfile={textfile}:x={x}:y={y}:fontsize={size}:fontcolor={color}:"
            f"alpha='{fade(a, b)}':enable='between(t,{a},{b})'")

# A name card at the top right, clear of Graham, from 0.6 to 4.8 s.
card = ",".join([
    "drawbox=x=680:y=36:w=560:h=92:color=0x0A1A33@0.82:t=fill:enable='between(t,0.6,4.8)'",
    "drawbox=x=680:y=36:w=5:h=92:color=0x5CC8E8@1:t=fill:enable='between(t,0.6,4.8)'",
    dt("lt1.txt", 704, 50, 34, "0xF6F8FA", 0.6, 4.8),
    dt("lt2.txt", 704, 92, 22, "0x9FDDF2", 0.6, 4.8),
])
vf = f"{CROP},fps=25,fade=t=in:st=0:d=0.35,{card},fade=t=out:st={round(LEN - 0.45, 2)}:d=0.45"
af = f"afade=t=in:d=0.08,afade=t=out:st={round(LEN - 0.45, 2)}:d=0.45"
subprocess.run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-ss", f"{A0:.2f}", "-to", f"{A1:.2f}", "-i", src,
                "-vf", vf, "-af", af, "-c:v", "libx264", "-preset", "slow", "-crf", "22", "-profile:v", "high",
                "-pix_fmt", "yuv420p", "-movflags", "+faststart", "-c:a", "aac", "-b:a", "128k", "-ac", "2", out], check=True)
if poster:
    subprocess.run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-ss", f"{POSTER_T:.2f}", "-i", src,
                    "-frames:v", "1", "-vf", CROP, "-q:v", "3", poster], check=True)
for k in texts:
    os.remove(k)
print("ok", out, os.path.getsize(out), poster or "")

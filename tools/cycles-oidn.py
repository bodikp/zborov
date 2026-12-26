"""Optional Open Image Denoise 1.x or 2.x helper for Blender distributions without OIDN."""
import ctypes, os, sys
prefix, w, h = sys.argv[1:]
width, height = int(w), int(h)
external = os.environ['OIDN_LIBRARY']
oidn = ctypes.CDLL(external)
def fn(name, ret, inputs):
    kinds = {"i":ctypes.c_int,"p":ctypes.c_void_p,"s":ctypes.c_char_p,
             "n":None,"z":ctypes.c_size_t,"b":ctypes.c_bool}
    f = getattr(oidn, "oidn"+name)
    f.argtypes = [kinds[c] for c in inputs]
    f.restype = kinds[ret]
    return f
device = fn("NewDevice","p","i")(1)
fn("CommitDevice","n","p")(device)

f = fn("NewFilter","p","ps")(device, b"RT")
arrays = {}
for k in ("color", "normal", "albedo", "output"):
    raw = (ctypes.c_float*(width*height*4))()
    if k != "output":
        with open(prefix+"-"+k+".raw", "rb") as src:
            assert src.readinto(raw) == ctypes.sizeof(raw)
    else:
        for i in range(3, len(raw), 4):
            raw[i] = 1
    arrays[k] = raw
    fn("SetSharedFilterImage","n","pspizzzzz")(f,k.encode(),raw,3,width,height,0,16,width*16)
fn("SetFilterBool" if hasattr(oidn, "oidnSetFilterBool") else "SetFilter1b","n","psb")(f,b"hdr",True)
fn("CommitFilter","n","p")(f)
fn("ExecuteFilter","n","p")(f)
msg = ctypes.c_char_p()
if fn("GetDeviceError","i","pp")(device,ctypes.byref(msg)):
    raise RuntimeError(msg.value)
fn("ReleaseFilter","n","p")(f)
fn("ReleaseDevice","n","p")(device)
with open(prefix+"-output.raw","wb") as out:
    out.write(arrays["output"])

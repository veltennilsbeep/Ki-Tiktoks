# Test page for the Teil-3 world: Teil-2 page + k3_world.js + debug camera (window.__CAM=[x,y,z,yaw,pitch,fov])
import pathlib
H = pathlib.Path(__file__).resolve().parent.parent / 'code'
s = (H/'kaufhaus2.html').read_text()
def rep(s, old, new, n=1):
    assert s.count(old) == n, (old, s.count(old)); return s.replace(old, new)
s = rep(s, "B(0.4,TOP+0.6,Z1-Z0,KC.wall,X0-0.2,TOP/2,(Z0+Z1)/2);", "")
s = rep(s, "&& !(y===0 && Math.abs(z+6.2)<0.1)) shop(", "&& !(y===0 && Math.abs(z+6.2)<0.1) && !(y===0 && Math.abs(z-3.4)<0.1)) shop(")
s = rep(s, "[[-80,X0-0.4],[X1+0.4,80]]", "[[-80,-28.0],[X1+0.4,80]]")
s = rep(s, "// ================= TEIL 2: timing", (H/'k3_world.js').read_text() + "\n// ================= TEIL 2: timing")
s = rep(s, "window.setT = ", "UPD.push(t=>{ const c=window.__CAM; if (!c) return; camera.position.set(c[0],c[1],c[2]); camera.rotation.set(c[4],c[3],0); camera.fov=c[5]; camera.updateProjectionMatrix(); });\nwindow.setT = ")
(H/'kaufhaus3_test.html').write_text(s); print('ok')

// 만화풍 재질: 세 단계 명암 + 테두리 빛 + 피격 번쩍임 + 외곽선
import * as T from 'three';
const g = new Uint8Array([105, 175, 235, 255]);
export const gradient = new T.DataTexture(g, 4, 1, T.RedFormat); gradient.minFilter = gradient.magFilter = T.NearestFilter; gradient.needsUpdate = true;
export const shared = { uTime: { value: 0 }, uRim: { value: new T.Color('#bcd4ff') }, uRimK: { value: .55 } };
// 머리 위 꼭짓점 셰이더에 끼워 넣을 코드(vs)와 앞머리(head)를 받아 재질을 만든다
export function toonMat(opt = {}, patch) {
  const m = new T.MeshToonMaterial({ vertexColors: true, gradientMap: gradient, ...opt });
  m.userData.u = { uFlash: { value: 0 }, uFlashC: { value: new T.Color('#ffffff') }, uFade: { value: 0 }, uGlow: { value: new T.Color(0, 0, 0) }, uSway: { value: new T.Vector4() } };
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, m.userData.u, shared);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      uniform float uFlash,uFade,uRimK,uTime; uniform vec3 uFlashC,uRim,uGlow;
      #ifdef CROWD
      varying vec2 vCF;
      #endif`)
      .replace('#include <opaque_fragment>', `
      vec3 vN=normalize(vNormal); vec3 vV=normalize(vViewPosition);
      float rim=pow(1.-clamp(dot(vN,vV),0.,1.),2.6)*smoothstep(-.35,.6,vN.y);
      outgoingLight+=uRim*rim*uRimK*(diffuseColor.rgb*.7+.3);
      float fl=uFlash, fd=uFade;
      #ifdef CROWD
      fl=vCF.x; fd=vCF.y;
      #endif
      outgoingLight+=uGlow*(.35+rim*2.2);
      outgoingLight=mix(outgoingLight,uFlashC*1.6,clamp(fl,0.,1.));
      if(fd>0.){ float dn=fract(sin(dot(floor(gl_FragCoord.xy*.5),vec2(12.9898,78.233)))*43758.5453); if(dn<fd) discard; }
      #include <opaque_fragment>`);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
      uniform vec4 uSway; uniform float uTime; attribute float aCape;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
      #ifndef CROWD
      if(aCape>0.){ float w=aCape*aCape; transformed.z-=w*(uSway.x*1.05+.05+sin(uTime*7.+aCape*5.+position.x*3.)*(.04+uSway.x*.12)); transformed.y+=w*uSway.x*.42; transformed.x+=w*(uSway.y*.5+sin(uTime*5.+aCape*4.)*.05); }
      #endif`);
    patch?.(s);
  };
  m.customProgramCacheKey = () => (opt.defines ? 'crowd' : 'toon') + (patch ? patch.key || 'p' : '');
  return m;
}
export function outlineMat(w = .022, color = '#1b1220', patch) {
  const m = new T.MeshBasicMaterial({ color, side: T.BackSide, fog: true });
  m.userData.u = { uFade: { value: 0 }, uSway: { value: new T.Vector4() } };
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, shared, m.userData.u);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform vec4 uSway; uniform float uTime; attribute float aCape;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
      transformed+=normalize(normal)*${w.toFixed(4)};
      if(aCape>0.){ float w=aCape*aCape; transformed.z-=w*(uSway.x*1.05+.05+sin(uTime*7.+aCape*5.+position.x*3.)*(.04+uSway.x*.12)); transformed.y+=w*uSway.x*.42; transformed.x+=w*(uSway.y*.5+sin(uTime*5.+aCape*4.)*.05); }`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uFade;').replace('#include <opaque_fragment>', 'if(uFade>.02) discard;\n#include <opaque_fragment>');
    patch?.(s);
  };
  m.customProgramCacheKey = () => 'ol' + w + (patch ? 'p' : '');
  return m;
}

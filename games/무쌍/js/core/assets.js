// 모든 그림·모델을 불러오는 곳. 파일 이름은 assets 폴더와 같다
import * as T from 'three';
export const A = { tex: {}, port: {}, bodies: null, low: null, anims: null, props: null, atlas: null };
const base = new URL('../../assets/', import.meta.url).href;
export const url = p => base + p;
const TEX = ['grass', 'moss', 'dirt', 'cobble', 'rock', 'snow', 'bark'];
export async function loadAll(progress) {
  const gl = new T.GLTFLoader(), tl = new T.TextureLoader();
  const jobs = [
    ['몸체 모델', async () => A.bodies = await gl.loadAsync(url('models/bodies.glb'))],
    ['병사 모델', async () => A.low = await gl.loadAsync(url('models/bodies_low.glb'))],
    ['움직임', async () => A.anims = await gl.loadAsync(url('models/anims.glb'))],
    ['전장 소품', async () => A.props = await gl.loadAsync(url('models/props.glb'))],
    ['이펙트', async () => A.atlas = await (await fetch(url('textures/atlas.json'))).json()],
    ...['particles', 'flipbook'].map(n => ['이펙트', async () => { const t = A.tex[n] = await tl.loadAsync(url(`textures/${n}.webp`)); t.colorSpace = T.SRGBColorSpace; t.flipY = false; t.generateMipmaps = true; }]),
    ...TEX.map(n => ['지형', async () => { const t = A.tex[n] = await tl.loadAsync(url(`textures/${n}.webp`)); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 4; }]),
  ];
  let done = 0;
  await Promise.all(jobs.map(async ([n, f]) => { await f(); progress?.(++done / jobs.length, n); }));
}
export const portrait = id => url(`portraits/${id}.webp`);

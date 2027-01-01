// The guide as the 3D model. Same interface as nakul.js: pose, view, draw, energy.
import { GuideCharacter } from './guide3d.js';

const SMILE = { smileLeft: 0.8, smileRight: 0.72, browRaise: 0.12 }, WARM = { smileLeft: 0.42, smileRight: 0.36 };
const FACES = { wave: SMILE, welcome: SMILE, laugh: SMILE, applause: SMILE, thanks: SMILE, handshake: SMILE, ok: SMILE, flex: SMILE, bow: WARM, cuff: WARM, steeple: WARM, three: WARM, measure: WARM, tiny: WARM, surprise: { surprise: 1 }, shout: { surprise: 0.7 }, lookout: { browRaise: 1 }, shrug: { browRaise: 0.8 }, embarrassed: WARM, sleep: { blinkLeft: 1, blinkRight: 1 } };
const LEAD = 35; // milliseconds: makes up for the softening of the movement
// centre height and visible height, in metres
const VIEW = { bust: [1.625, 0.42], figure: [1.418, 0.83], full: [1.418, 0.83] };

export async function createFigure(canvas, still, api) {
  const g = new GuideCharacter(canvas, { url: './character.glb', canvas, controls: false, follow: !still });
  await g.ready;
  let t = 0, until = Infinity;
  Object.assign(api, {
    pose(name, seconds = Infinity) { g.setExpression(FACES[name] || {}); until = t + seconds; if (still) api.draw(t); },
    view(kind, w, h) {
      const [y, tall] = VIEW[kind], c = g.camera;
      g.renderer.setPixelRatio(Math.min(2, Math.max(1.5, devicePixelRatio))); g.renderer.setSize(w, h, false);
      c.aspect = w / h; c.position.set(0.008, y, 0.05 + tall / 2 / Math.tan((c.fov * Math.PI) / 360)); c.lookAt(0.008, y, 0.05); c.updateProjectionMatrix(); g.fly = null;
      g.px.value = (2 * Math.tan((c.fov * Math.PI) / 360)) / h; if (still) api.draw(t);
    },
    draw(time) {
      if (!still && time - t < (api.lips?.speaking ? 0.012 : 0.03)) return; // 30 pictures a second is enough here, and leaves the rest to the castle; lips need more
      const dt = Math.min(0.05, Math.max(0, time - t)); t = time;
      if (t > until) { until = Infinity; g.setExpression('neutral'); }
      g.mouth = still ? null : api.lips?.at(performance.now() + LEAD) || null; // from lips.js: shapes while a word is said, closed in the pauses
      g.update(still ? 1 : dt); g.render();
    },
  });
  api.view('figure', 270, 210); await g.renderer.compileAsync(g.scene, g.camera); api.draw(0.05);
  return api;
}

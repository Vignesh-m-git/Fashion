/**
 * Procedural textures for the 3D scenes.
 * These are ABSTRACT textile textures (weave + gold stitch rhythm). They are
 * deliberately NOT depictions of any real Fashion Outfits embroidery design.
 */
import { CanvasTexture, RepeatWrapping, LinearMipmapLinearFilter, type Texture } from 'three';

/** Warm silk weave with a gold stitch rhythm. Returns a tileable CanvasTexture. */
export function createSilkTexture(size = 512): Texture {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d');
  if (!g) throw new Error('2D canvas unavailable');

  // Base silk gradient (burgundy → deep wine)
  const base = g.createLinearGradient(0, 0, size, size);
  base.addColorStop(0, '#6e1a28');
  base.addColorStop(1, '#4a0f1a');
  g.fillStyle = base;
  g.fillRect(0, 0, size, size);

  // Fine warp/weft threads
  g.globalAlpha = 0.07;
  for (let i = 0; i < size; i += 2) {
    g.fillStyle = i % 4 === 0 ? '#ffffff' : '#000000';
    g.fillRect(i, 0, 1, size);
    g.fillRect(0, i, size, 1);
  }
  g.globalAlpha = 1;

  // Gold stitch rhythm: a tileable grid of small arcs
  g.strokeStyle = 'rgba(228, 201, 136, 0.55)';
  g.lineWidth = 2;
  const step = size / 4;
  for (let y = 0; y < 4; y++) {
    for (let x = 0; x < 4; x++) {
      const cx = x * step + step / 2;
      const cy = y * step + step / 2;
      g.beginPath();
      g.arc(cx, cy, step * 0.22, 0.2, Math.PI - 0.2);
      g.stroke();
      g.beginPath();
      g.arc(cx, cy, step * 0.12, Math.PI + 0.3, Math.PI * 2 - 0.3);
      g.stroke();
    }
  }

  const tex = new CanvasTexture(c);
  tex.wrapS = tex.wrapT = RepeatWrapping;
  tex.anisotropy = 4;
  tex.minFilter = LinearMipmapLinearFilter;
  tex.generateMipmaps = true;
  return tex;
}

import {
  CanvasTexture, Color, ExtrudeGeometry, Group, LinearFilter, Mesh, MeshBasicMaterial,
  OrthographicCamera, PlaneGeometry, Scene, Shape, ShapeGeometry, SRGBColorSpace,
  WebGLRenderer,
} from 'three';

type Tile = { label: string; x: number; z: number };

export const platform = { size: 5.66, radius: 0.52, depth: 0.34, top: '#202129', side: '#14151b' };
export const tileStyle = { size: 2.03, radius: 0.24, depth: 0.25, top: '#30323d', side: '#23252e' };
export const logoParts = [
  [[13.5, 2], [20, 2], [8, 14], [4.75, 10.75]],
  [[13.5, 11.5], [20, 11.5], [14.6, 16.9], [20, 22], [13.5, 22], [8.25, 16.85]],
];

export function roundedSquare(size: number, radius: number) {
  const shape = new Shape();
  const h = size / 2;
  shape.moveTo(-h + radius, -h);
  shape.lineTo(h - radius, -h);
  shape.quadraticCurveTo(h, -h, h, -h + radius);
  shape.lineTo(h, h - radius);
  shape.quadraticCurveTo(h, h, h - radius, h);
  shape.lineTo(-h + radius, h);
  shape.quadraticCurveTo(-h, h, -h, h - radius);
  shape.lineTo(-h, -h + radius);
  shape.quadraticCurveTo(-h, -h, -h + radius, -h);
  return shape;
}

export function sceneCamera(aspect: number) {
  const width = 8.65;
  const height = width / aspect;
  const camera = new OrthographicCamera(-width / 2, width / 2, height / 2, -height / 2, 0.1, 50);
  camera.position.set(4.4, 8.1, 8.4);
  camera.lookAt(0, 0.12, 0);
  camera.updateMatrixWorld();
  return camera;
}

function block(style: typeof platform) {
  const geometry = new ExtrudeGeometry(roundedSquare(style.size, style.radius), {
    depth: style.depth, bevelEnabled: false, curveSegments: 8,
  });
  geometry.rotateX(-Math.PI / 2);
  return new Mesh(geometry, [
    new MeshBasicMaterial({ color: style.top }),
    new MeshBasicMaterial({ color: style.side }),
  ]);
}

function tileLabel(label: string) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 144;
  const context = canvas.getContext('2d')!;
  context.font = '600 82px system-ui';
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.fillStyle = '#F2F2F2';
  context.fillText(label, canvas.width / 2, canvas.height / 2);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.minFilter = LinearFilter;
  const mesh = new Mesh(new PlaneGeometry(1.65, 0.464), new MeshBasicMaterial({
    map: texture, transparent: true, depthWrite: false,
  }));
  mesh.rotation.x = -Math.PI / 2;
  return mesh;
}

export function mountScene(canvas: HTMLCanvasElement, tiles: readonly Tile[], accent: string) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  const scene = new Scene();
  scene.add(block(platform));

  for (const { label, x, z } of tiles) {
    const tile = block(tileStyle);
    tile.position.set(x, platform.depth, z);
    scene.add(tile);
    const text = tileLabel(label);
    text.position.set(x, platform.depth + tileStyle.depth + 0.003, z);
    scene.add(text);
  }

  const logo = new Group();
  logo.position.y = platform.depth + 0.004;
  for (const [index, points] of logoParts.entries()) {
    const shape = new Shape();
    for (const [i, [x, y]] of points.entries()) {
      const px = (x - 12) * 0.044;
      const py = (12 - y) * 0.044;
      if (i === 0) shape.moveTo(px, py);
      else shape.lineTo(px, py);
    }
    shape.closePath();
    const material = new MeshBasicMaterial({ color: new Color(accent).multiplyScalar(index ? 0.8 : 1) });
    logo.add(new Mesh(new ShapeGeometry(shape), material));
  }
  logo.rotation.x = -Math.PI / 2;
  scene.add(logo);

  function render() {
    const { width, height } = canvas.getBoundingClientRect();
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    renderer.render(scene, sceneCamera(width / height));
  }

  const observer = new ResizeObserver(render);
  observer.observe(canvas);
  render();

  return {
    dispose() {
      observer.disconnect();
      scene.traverse((object) => {
        if (!(object instanceof Mesh)) return;
        object.geometry.dispose();
        const materials = Array.isArray(object.material) ? object.material : [object.material];
        for (const material of materials) {
          if (material instanceof MeshBasicMaterial) material.map?.dispose();
          material.dispose();
        }
      });
      renderer.dispose();
    },
  };
}

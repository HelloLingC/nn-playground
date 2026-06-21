import type { DatasetType, DataPoint } from '../types';

export function generateDataset(type: DatasetType, noise: number = 0): DataPoint[] {
  const data: DataPoint[] = [];
  const addNoise = (v: number): number => v + (Math.random() * 2 - 1) * noise;

  switch (type) {
    case 'xor': {
      const points: number[][] = [[0, 0], [0, 1], [1, 0], [1, 1]];
      const labels: number[] = [0, 1, 1, 0];
      for (let i = 0; i < 200; i++) {
        const idx = Math.floor(Math.random() * 4);
        data.push({
          x: addNoise(points[idx][0]),
          y: addNoise(points[idx][1]),
          label: labels[idx],
        });
      }
      break;
    }
    case 'circle': {
      for (let i = 0; i < 300; i++) {
        const angle = Math.random() * Math.PI * 2;
        const r = Math.random() * 0.5;
        data.push({
          x: addNoise(Math.cos(angle) * r),
          y: addNoise(Math.sin(angle) * r),
          label: 1,
        });
      }
      for (let i = 0; i < 300; i++) {
        const angle = Math.random() * Math.PI * 2;
        const r = 0.7 + Math.random() * 0.3;
        data.push({
          x: addNoise(Math.cos(angle) * r),
          y: addNoise(Math.sin(angle) * r),
          label: 0,
        });
      }
      break;
    }
    case 'spiral': {
      for (let i = 0; i < 200; i++) {
        const t = (i / 200) * 2 * Math.PI;
        const r = (t + 0.3) / (2 * Math.PI);
        data.push({
          x: addNoise(r * Math.cos(t)),
          y: addNoise(r * Math.sin(t)),
          label: 1,
        });
        data.push({
          x: addNoise(r * Math.cos(t + Math.PI)),
          y: addNoise(r * Math.sin(t + Math.PI)),
          label: 0,
        });
      }
      break;
    }
    case 'moons': {
      for (let i = 0; i < 300; i++) {
        const angle = Math.random() * Math.PI;
        data.push({
          x: addNoise(Math.cos(angle)),
          y: addNoise(Math.sin(angle)),
          label: 1,
        });
      }
      for (let i = 0; i < 300; i++) {
        const angle = Math.random() * Math.PI;
        data.push({
          x: addNoise(1 - Math.cos(angle) + 0.5),
          y: addNoise(0.5 - Math.sin(angle) - 0.3),
          label: 0,
        });
      }
      break;
    }
    case 'gaussian': {
      for (let i = 0; i < 300; i++) {
        data.push({
          x: addNoise(-0.5 + Math.random() * 0.4 - 0.2),
          y: addNoise(-0.5 + Math.random() * 0.4 - 0.2),
          label: 1,
        });
      }
      for (let i = 0; i < 300; i++) {
        data.push({
          x: addNoise(0.5 + Math.random() * 0.4 - 0.2),
          y: addNoise(0.5 + Math.random() * 0.4 - 0.2),
          label: 0,
        });
      }
      break;
    }
  }

  // Normalize to [-1, 1] range
  let minX = Infinity,
    maxX = -Infinity,
    minY = Infinity,
    maxY = -Infinity;
  for (const p of data) {
    minX = Math.min(minX, p.x);
    maxX = Math.max(maxX, p.x);
    minY = Math.min(minY, p.y);
    maxY = Math.max(maxY, p.y);
  }
  const rangeX = Math.max(maxX - minX, 0.01);
  const rangeY = Math.max(maxY - minY, 0.01);
  const scale = Math.max(rangeX, rangeY);
  const cx = (minX + maxX) / 2;
  const cy = (minY + maxY) / 2;
  for (const p of data) {
    p.x = ((p.x - cx) / scale) * 1.8;
    p.y = ((p.y - cy) / scale) * 1.8;
  }

  return data;
}

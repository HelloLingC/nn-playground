import type { ActivationType } from '../types';

export function activate(x: number, type: ActivationType): number {
  switch (type) {
    case 'relu': return Math.max(0, x);
    case 'leaky_relu': return x > 0 ? x : 0.01 * x;
    case 'sigmoid': return 1 / (1 + Math.exp(-Math.max(-500, Math.min(500, x))));
    case 'tanh': return Math.tanh(x);
    default: return Math.tanh(x);
  }
}

export function activateDerivative(x: number, type: ActivationType): number {
  switch (type) {
    case 'relu': return x > 0 ? 1 : 0;
    case 'leaky_relu': return x > 0 ? 1 : 0.01;
    case 'sigmoid': { const s = 1 / (1 + Math.exp(-Math.max(-500, Math.min(500, x)))); return s * (1 - s); }
    case 'tanh': { const t = Math.tanh(x); return 1 - t * t; }
    default: { const t = Math.tanh(x); return 1 - t * t; }
  }
}

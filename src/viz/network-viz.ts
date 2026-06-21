import type { NeuralNetwork } from '../nn/network';
import { t } from '../i18n';

export class NetworkVisualizer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d')!;
  }

  resize(): void {
    const dpr = window.devicePixelRatio || 1;
    const rect = this.canvas.getBoundingClientRect();
    this.canvas.width = rect.width * dpr;
    this.canvas.height = rect.height * dpr;
    this.ctx.scale(dpr, dpr);
    this.canvas.style.width = rect.width + 'px';
    this.canvas.style.height = rect.height + 'px';
  }

  private getCanvasSize(): { w: number; h: number } {
    const rect = this.canvas.getBoundingClientRect();
    return { w: rect.width, h: rect.height };
  }

  draw(nn: NeuralNetwork, pulse: number): void {
    const ctx = this.ctx;
    const { w, h } = this.getCanvasSize();
    ctx.clearRect(0, 0, w, h);

    const layers = nn.architecture;
    const numLayers = layers.length;
    const maxNeurons = Math.max(...layers);
    const padding = 40;
    const layerSpacing = (w - padding * 2) / (numLayers - 1);
    const neuronRadius = Math.min(16, (h - padding * 2) / (maxNeurons * 2.5));

    // Calculate positions
    const positions: { x: number; y: number }[][] = [];
    for (let l = 0; l < numLayers; l++) {
      const layerPositions: { x: number; y: number }[] = [];
      const n = layers[l];
      const totalHeight = (n - 1) * (neuronRadius * 2.5);
      const startY = (h - totalHeight) / 2;
      for (let i = 0; i < n; i++) {
        layerPositions.push({
          x: padding + l * layerSpacing,
          y: startY + i * (neuronRadius * 2.5),
        });
      }
      positions.push(layerPositions);
    }

    // Draw connections
    for (let l = 0; l < nn.weights.length; l++) {
      for (let j = 0; j < nn.weights[l].length; j++) {
        for (let k = 0; k < nn.weights[l][j].length; k++) {
          const weight = nn.weights[l][j][k];
          const absW = Math.min(Math.abs(weight), 3);
          const lineWidth = 0.5 + absW * 1.5;
          const alpha = 0.15 + Math.min(absW / 3, 0.6);

          const from = positions[l][k];
          const to = positions[l + 1][j];

          ctx.beginPath();
          ctx.moveTo(from.x, from.y);
          ctx.lineTo(to.x, to.y);

          if (weight > 0) {
            ctx.strokeStyle = `rgba(78, 205, 196, ${alpha})`;
          } else {
            ctx.strokeStyle = `rgba(255, 107, 138, ${alpha})`;
          }
          ctx.lineWidth = lineWidth;
          ctx.stroke();
        }
      }
    }

    // Draw neurons
    const pulseVal = Math.sin(pulse) * 0.15 + 0.85;
    for (let l = 0; l < numLayers; l++) {
      for (let i = 0; i < layers[l]; i++) {
        const pos = positions[l][i];
        const activation = nn.activations[l] ? nn.activations[l][i] : 0;
        const absAct = Math.abs(activation);

        // Glow
        if (absAct > 0.1) {
          const gradient = ctx.createRadialGradient(pos.x, pos.y, 0, pos.x, pos.y, neuronRadius * 2);
          const glowColor = activation > 0 ? '78, 205, 196' : '255, 107, 138';
          gradient.addColorStop(0, `rgba(${glowColor}, ${absAct * 0.3 * pulseVal})`);
          gradient.addColorStop(1, `rgba(${glowColor}, 0)`);
          ctx.fillStyle = gradient;
          ctx.beginPath();
          ctx.arc(pos.x, pos.y, neuronRadius * 2, 0, Math.PI * 2);
          ctx.fill();
        }

        // Neuron circle
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, neuronRadius, 0, Math.PI * 2);

        // Fill based on activation
        if (l === 0) {
          const clamped = Math.max(-1, Math.min(1, activation));
          const intensity = (clamped + 1) / 2;
          const r = Math.round(78 * intensity + 30 * (1 - intensity));
          const g = Math.round(205 * intensity + 40 * (1 - intensity));
          const b = Math.round(196 * intensity + 60 * (1 - intensity));
          ctx.fillStyle = `rgb(${r}, ${g}, ${b})`;
        } else if (l === numLayers - 1) {
          const v = Math.max(0, Math.min(1, (activation + 1) / 2));
          const r = Math.round(255 * v);
          const g = Math.round(205 * v + 50 * (1 - v));
          const b = Math.round(196 * v + 80 * (1 - v));
          ctx.fillStyle = `rgb(${r}, ${g}, ${b})`;
        } else {
          const intensity = (activation + 1) / 2;
          const r = Math.round(78 * intensity + 30 * (1 - intensity));
          const g = Math.round(205 * intensity + 40 * (1 - intensity));
          const b = Math.round(196 * intensity + 60 * (1 - intensity));
          ctx.fillStyle = `rgb(${r}, ${g}, ${b})`;
        }
        ctx.fill();

        ctx.strokeStyle = '#4a4e68';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        // Activation value text
        if (neuronRadius > 10) {
          ctx.fillStyle = absAct > 0.5 ? '#fff' : '#aaa';
          ctx.font = `${Math.max(8, neuronRadius * 0.7)}px monospace`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(activation.toFixed(1), pos.x, pos.y);
        }
      }
    }

    // Layer labels
    const layerNames = [t('layer.input'), ...Array(numLayers - 2).fill(t('layer.hidden')), t('layer.output')];
    ctx.font = '10px sans-serif';
    ctx.fillStyle = '#8b8fa8';
    ctx.textAlign = 'center';
    for (let l = 0; l < numLayers; l++) {
      const x = positions[l][0].x;
      ctx.fillText(layerNames[l], x, h - 8);
      ctx.fillText(`(${layers[l]})`, x, h - 0);
    }
  }
}

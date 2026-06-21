import type { NeuralNetwork } from '../nn/network';
import type { DataPoint } from '../types';

export class BoundaryVisualizer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private boundaryImageData: ImageData | null = null;
  private boundaryPreds: number[][] | null = null;
  private boundaryDirty: boolean = true;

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
    this.boundaryDirty = true;
  }

  markDirty(): void {
    this.boundaryDirty = true;
  }

  draw(nn: NeuralNetwork, data: DataPoint[]): void {
    const ctx = this.ctx;
    const { w, h } = this.getCanvasSize();
    const resolution = 3;

    // Draw decision boundary as background
    if (this.boundaryDirty || !this.boundaryImageData) {
      const cols = Math.ceil(w / resolution);
      const rows = Math.ceil(h / resolution);
      const imgData = ctx.createImageData(cols, rows);
      this.boundaryPreds = [];
      const range = 2.0;

      for (let py = 0; py < rows; py++) {
        this.boundaryPreds[py] = [];
        for (let px = 0; px < cols; px++) {
          const x = (px * resolution / w) * range * 2 - range;
          const y = (py * resolution / h) * range * 2 - range;
          const output = nn.predict([x, y])[0];
          const confidence = Math.abs(output - 0.5) * 2;
          this.boundaryPreds[py][px] = output;

          let r: number, g: number, b: number, a: number;
          if (output > 0.5) {
            r = Math.round(30 + 48 * confidence);
            g = Math.round(30 + 175 * confidence);
            b = Math.round(40 + 156 * confidence);
            a = Math.round(60 + 100 * confidence);
          } else {
            r = Math.round(30 + 225 * confidence);
            g = Math.round(30 + 77 * confidence);
            b = Math.round(40 + 98 * confidence);
            a = Math.round(60 + 100 * confidence);
          }

          const idx = (py * cols + px) * 4;
          imgData.data[idx] = r;
          imgData.data[idx + 1] = g;
          imgData.data[idx + 2] = b;
          imgData.data[idx + 3] = a;
        }
      }
      this.boundaryImageData = imgData;
      this.boundaryDirty = false;
    }

    ctx.clearRect(0, 0, w, h);

    // Draw boundary heatmap
    const tempCanvas = document.createElement('canvas');
    tempCanvas.width = Math.ceil(w / resolution);
    tempCanvas.height = Math.ceil(h / resolution);
    tempCanvas.getContext('2d')!.putImageData(this.boundaryImageData!, 0, 0);
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(tempCanvas, 0, 0, w, h);

    // Draw explicit decision contour where prediction crosses 0.5
    if (this.boundaryPreds) {
      const cols = Math.ceil(w / resolution);
      const rows = Math.ceil(h / resolution);
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.95)';
      ctx.lineWidth = 1.5;
      ctx.shadowColor = 'rgba(0, 0, 0, 0.4)';
      ctx.shadowBlur = 3;
      ctx.beginPath();

      for (let py = 0; py < rows; py++) {
        for (let px = 0; px < cols; px++) {
          const curr = this.boundaryPreds[py][px];
          const right = px + 1 < cols ? this.boundaryPreds[py][px + 1] : null;
          const bottom = py + 1 < rows ? this.boundaryPreds[py + 1][px] : null;

          if (right !== null && (curr > 0.5) !== (right > 0.5)) {
            const x = (px + 1) * resolution;
            const y1 = py * resolution;
            const y2 = (py + 1) * resolution;
            ctx.moveTo(x, y1);
            ctx.lineTo(x, y2);
          }

          if (bottom !== null && (curr > 0.5) !== (bottom > 0.5)) {
            const x1 = px * resolution;
            const x2 = (px + 1) * resolution;
            const y = (py + 1) * resolution;
            ctx.moveTo(x1, y);
            ctx.lineTo(x2, y);
          }
        }
      }
      ctx.stroke();
      ctx.restore();
    }

    // Draw grid
    ctx.strokeStyle = 'rgba(255,255,255,0.05)';
    ctx.lineWidth = 0.5;
    const range = 2.0;
    for (let v = -2; v <= 2; v += 0.5) {
      const px = ((v + range) / (range * 2)) * w;
      const py = ((v + range) / (range * 2)) * h;
      ctx.beginPath(); ctx.moveTo(px, 0); ctx.lineTo(px, h); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, py); ctx.lineTo(w, py); ctx.stroke();
    }

    // Draw axes
    ctx.strokeStyle = 'rgba(255,255,255,0.15)';
    ctx.lineWidth = 1;
    const ox = w / 2, oy = h / 2;
    ctx.beginPath(); ctx.moveTo(ox, 0); ctx.lineTo(ox, h); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, oy); ctx.lineTo(w, oy); ctx.stroke();

    // Draw data points
    for (const p of data) {
      const px = ((p.x + range) / (range * 2)) * w;
      const py = ((p.y + range) / (range * 2)) * h;

      ctx.beginPath();
      ctx.arc(px, py, 3, 0, Math.PI * 2);

      if (p.label === 1) {
        ctx.fillStyle = '#4ecdc4';
        ctx.strokeStyle = '#2a9d8f';
      } else {
        ctx.fillStyle = '#ff6b8a';
        ctx.strokeStyle = '#c44569';
      }
      ctx.fill();
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  }

  private getCanvasSize(): { w: number; h: number } {
    const rect = this.canvas.getBoundingClientRect();
    return { w: rect.width, h: rect.height };
  }
}

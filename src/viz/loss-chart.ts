export class LossChart {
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

  draw(history: number[]): void {
    const ctx = this.ctx;
    const { w, h } = this.getCanvasSize();
    ctx.clearRect(0, 0, w, h);

    if (history.length < 2) return;

    const padding = { top: 10, right: 20, bottom: 20, left: 50 };
    const chartW = w - padding.left - padding.right;
    const chartH = h - padding.top - padding.bottom;

    const maxLoss = Math.max(...history, 0.01);
    const minLoss = 0;

    // Grid lines
    ctx.strokeStyle = 'rgba(255,255,255,0.06)';
    ctx.lineWidth = 0.5;
    for (let i = 0; i <= 4; i++) {
      const y = padding.top + (chartH * i / 4);
      ctx.beginPath(); ctx.moveTo(padding.left, y); ctx.lineTo(w - padding.right, y); ctx.stroke();
    }

    // Y axis labels
    ctx.font = '9px monospace';
    ctx.fillStyle = '#8b8fa8';
    ctx.textAlign = 'right';
    for (let i = 0; i <= 4; i++) {
      const val = maxLoss - (maxLoss - minLoss) * i / 4;
      const y = padding.top + (chartH * i / 4);
      ctx.fillText(val.toFixed(3), padding.left - 6, y + 3);
    }

    // Loss line
    ctx.beginPath();
    const step = Math.max(1, Math.floor(history.length / chartW));
    for (let i = 0; i < history.length; i += step) {
      const x = padding.left + (i / (history.length - 1)) * chartW;
      const y = padding.top + ((maxLoss - history[i]) / (maxLoss - minLoss)) * chartH;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = '#6c8cff';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Gradient fill
    const lastX = padding.left + chartW;
    ctx.lineTo(lastX, padding.top + chartH);
    ctx.lineTo(padding.left, padding.top + chartH);
    ctx.closePath();
    const gradient = ctx.createLinearGradient(0, padding.top, 0, padding.top + chartH);
    gradient.addColorStop(0, 'rgba(108, 140, 255, 0.2)');
    gradient.addColorStop(1, 'rgba(108, 140, 255, 0)');
    ctx.fillStyle = gradient;
    ctx.fill();
  }
}

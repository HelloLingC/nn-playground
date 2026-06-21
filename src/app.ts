import type { ActivationType, DatasetType, DataPoint } from './types';
import { NeuralNetwork } from './nn/network';
import { generateDataset } from './data/datasets';
import { scenarios, scenarioText } from './data/scenarios';
import type { Scenario } from './data/scenarios';
import { t, getLang, subscribe } from './i18n';
import { NetworkVisualizer } from './viz/network-viz';
import { BoundaryVisualizer } from './viz/boundary-viz';
import { LossChart } from './viz/loss-chart';

export class App {
  private nn!: NeuralNetwork;
  private data: DataPoint[] = [];
  private networkViz: NetworkVisualizer;
  private boundaryViz: BoundaryVisualizer;
  private lossChart: LossChart;

  private epoch = 0;
  private playing = false;
  private architecture: number[] = [2, 6, 4, 1];
  private activation: ActivationType = 'tanh';
  private lr = 0.03;
  private speed = 10;
  private noise = 0;
  private dataset: DatasetType = 'xor';
  private lastBoundaryEpoch = 0;

  private lossHistory: number[] = [];
  private neuronPulse = 0;
  private animFrame: number | null = null;
  private accuracy = 0;
  private currentScenario: Scenario | null = null;

  constructor() {
    this.networkViz = new NetworkVisualizer(document.getElementById('networkCanvas') as HTMLCanvasElement);
    this.boundaryViz = new BoundaryVisualizer(document.getElementById('dataCanvas') as HTMLCanvasElement);
    this.lossChart = new LossChart(document.getElementById('lossCanvas') as HTMLCanvasElement);

    this.setupUI();
    subscribe(() => this.onLangChange());
    this.reset();
  }

  private setupUI(): void {
    // Scenario selector
    const scenarioSelect = document.getElementById('scenarioSelect') as HTMLSelectElement;
    this.populateScenarios(scenarioSelect);

    scenarioSelect.addEventListener('change', () => {
      const id = scenarioSelect.value;
      const scenario = scenarios.find((s) => s.id === id) || null;
      this.currentScenario = scenario;
      if (scenario) {
        this.dataset = scenario.config.dataset;
        this.architecture = [...scenario.config.architecture];
        this.activation = scenario.config.activation;
        this.lr = scenario.config.lr;
        this.noise = scenario.config.noise;
        this.syncControlsToState();
        this.reset();
      }
      this.updateExplanationPanel();
    });

    // Dataset
    document.getElementById('datasetSelect')!.addEventListener('change', (e) => {
      this.dataset = (e.target as HTMLSelectElement).value as DatasetType;
      this.reset();
    });

    // Architecture
    document.querySelectorAll('.arch-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.arch-btn').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        this.architecture = (btn as HTMLElement).dataset.arch!.split(',').map(Number);
        this.reset();
      });
    });

    // Activation
    document.getElementById('activationSelect')!.addEventListener('change', (e) => {
      const select = e.target as HTMLSelectElement;
      this.activation = select.value as ActivationType;
      document.getElementById('actName')!.textContent = select.options[select.selectedIndex].text;
      this.reset();
    });

    // Learning rate
    const lrSlider = document.getElementById('lrSlider') as HTMLInputElement;
    lrSlider.addEventListener('input', () => {
      this.lr = parseFloat(lrSlider.value);
      document.getElementById('lrValue')!.textContent = this.lr.toFixed(3);
      if (this.nn) this.nn.lr = this.lr;
    });

    // Speed
    const speedSlider = document.getElementById('speedSlider') as HTMLInputElement;
    speedSlider.addEventListener('input', () => {
      this.speed = parseInt(speedSlider.value, 10);
      document.getElementById('speedValue')!.textContent = String(this.speed);
    });

    // Noise
    const noiseSlider = document.getElementById('noiseSlider') as HTMLInputElement;
    noiseSlider.addEventListener('input', () => {
      this.noise = parseFloat(noiseSlider.value);
      document.getElementById('noiseValue')!.textContent = this.noise.toFixed(2);
    });

    // Buttons
    document.getElementById('btnPlay')!.addEventListener('click', () => this.togglePlay());
    document.getElementById('btnStep')!.addEventListener('click', () => this.step());
    document.getElementById('btnReset')!.addEventListener('click', () => this.reset());

    // Resize
    window.addEventListener('resize', () => {
      this.resizeAll();
      this.boundaryViz.markDirty();
      this.draw();
    });

    // Initial resize
    setTimeout(() => {
      this.resizeAll();
      this.draw();
    }, 100);
  }

  private populateScenarios(select: HTMLSelectElement): void {
    const lang = getLang();
    // Clear existing options
    select.innerHTML = '';
    // Add the "none" option
    const noneOpt = document.createElement('option');
    noneOpt.value = '';
    noneOpt.textContent = t('scenario.none');
    select.appendChild(noneOpt);
    // Add scenario options
    scenarios.forEach((s) => {
      const opt = document.createElement('option');
      opt.value = s.id;
      opt.textContent = scenarioText[s.id][lang].title;
      select.appendChild(opt);
    });
  }

  private onLangChange(): void {
    const scenarioSelect = document.getElementById('scenarioSelect') as HTMLSelectElement;
    const currentValue = scenarioSelect.value;
    this.populateScenarios(scenarioSelect);
    // Restore the selected value
    scenarioSelect.value = currentValue;

    // Update play/pause button text
    const btn = document.getElementById('btnPlay')!;
    btn.textContent = this.playing ? t('controls.pause') : t('controls.train');

    // Update explanation panel
    this.updateExplanationPanel();

    // Update activation name in stats bar
    const activationSelect = document.getElementById('activationSelect') as HTMLSelectElement;
    document.getElementById('actName')!.textContent = activationSelect.options[activationSelect.selectedIndex].text;

    // Refresh network viz layer labels
    this.draw();
  }

  private resizeAll(): void {
    this.networkViz.resize();
    this.boundaryViz.resize();
    this.lossChart.resize();
  }

  private syncControlsToState(): void {
    const datasetSelect = document.getElementById('datasetSelect') as HTMLSelectElement;
    datasetSelect.value = this.dataset;

    document.querySelectorAll('.arch-btn').forEach((b) => b.classList.remove('active'));
    const archStr = this.architecture.join(',');
    const archBtn = document.querySelector(`.arch-btn[data-arch="${archStr}"]`);
    if (archBtn) archBtn.classList.add('active');

    const activationSelect = document.getElementById('activationSelect') as HTMLSelectElement;
    activationSelect.value = this.activation;
    document.getElementById('actName')!.textContent = activationSelect.options[activationSelect.selectedIndex].text;

    const lrSlider = document.getElementById('lrSlider') as HTMLInputElement;
    lrSlider.value = String(this.lr);
    document.getElementById('lrValue')!.textContent = this.lr.toFixed(3);

    const noiseSlider = document.getElementById('noiseSlider') as HTMLInputElement;
    noiseSlider.value = String(this.noise);
    document.getElementById('noiseValue')!.textContent = this.noise.toFixed(2);
  }

  private updateExplanationPanel(): void {
    const panel = document.getElementById('scenarioInfo')!;
    if (!this.currentScenario) {
      panel.style.display = 'none';
      return;
    }
    panel.style.display = 'block';
    const texts = scenarioText[this.currentScenario.id][getLang()];
    document.getElementById('scenarioQuestion')!.textContent = texts.question;
    document.getElementById('scenarioExplanation')!.textContent = texts.explanation;
    document.getElementById('scenarioSuggestion')!.textContent = texts.suggestion;
  }

  private reset(): void {
    this.playing = false;
    this.epoch = 0;
    this.lastBoundaryEpoch = 0;
    const btn = document.getElementById('btnPlay')!;
    btn.textContent = t('controls.train');
    btn.classList.add('primary');

    this.data = generateDataset(this.dataset, this.noise);
    this.nn = new NeuralNetwork(this.architecture, this.activation, this.lr);
    this.lossHistory = [];
    this.boundaryViz.markDirty();

    // Run one forward pass for initial visualization
    if (this.data.length > 0) {
      this.nn.forward([this.data[0].x, this.data[0].y]);
    }

    this.updateStats();
    this.draw();
  }

  private togglePlay(): void {
    this.playing = !this.playing;
    const btn = document.getElementById('btnPlay')!;
    if (this.playing) {
      btn.textContent = t('controls.pause');
      btn.classList.remove('primary');
      this.trainLoop();
    } else {
      btn.textContent = t('controls.train');
      btn.classList.add('primary');
      if (this.animFrame !== null) {
        cancelAnimationFrame(this.animFrame);
        this.animFrame = null;
      }
    }
  }

  private step(): void {
    this.trainEpoch();
    this.draw();
  }

  private trainEpoch(): void {
    // Shuffle data
    const shuffled = [...this.data].sort(() => Math.random() - 0.5);
    let totalLoss = 0;

    for (const p of shuffled) {
      const loss = this.nn.train([p.x, p.y], [p.label]);
      totalLoss += loss;
    }

    this.epoch++;
    const avgLoss = totalLoss / shuffled.length;
    this.lossHistory.push(avgLoss);

    // Keep loss history manageable
    if (this.lossHistory.length > 2000) {
      this.lossHistory = this.lossHistory.filter((_, i) => i % 2 === 0);
    }

    // Update boundary every few epochs for performance
    if (this.epoch - this.lastBoundaryEpoch >= 3) {
      this.boundaryViz.markDirty();
      this.lastBoundaryEpoch = this.epoch;
    }

    this.updateStats();
  }

  private trainLoop(): void {
    if (!this.playing) return;

    for (let i = 0; i < this.speed; i++) {
      this.trainEpoch();
    }

    this.neuronPulse += 0.1;
    this.draw();

    // Auto-stop when accuracy reaches 100%
    if (this.accuracy >= 100) {
      this.playing = false;
      const btn = document.getElementById('btnPlay')!;
      btn.textContent = t('controls.train');
      btn.classList.add('primary');
      return;
    }

    this.animFrame = requestAnimationFrame(() => this.trainLoop());
  }

  private draw(): void {
    this.networkViz.draw(this.nn, this.neuronPulse);
    this.boundaryViz.draw(this.nn, this.data);
    this.lossChart.draw(this.lossHistory);
  }

  private updateStats(): void {
    document.getElementById('epochCount')!.textContent = String(this.epoch);
    const lastLoss = this.lossHistory.length > 0 ? this.lossHistory[this.lossHistory.length - 1] : null;
    document.getElementById('lossValue')!.textContent = lastLoss !== null ? lastLoss.toFixed(4) : '-';
    document.getElementById('paramCount')!.textContent = String(this.nn.getParamCount());
    document.getElementById('dataCount')!.textContent = String(this.data.length);

    // Calculate accuracy
    let correct = 0;
    for (const p of this.data) {
      const pred = this.nn.predict([p.x, p.y])[0];
      if ((pred >= 0.5 && p.label === 1) || (pred < 0.5 && p.label === 0)) {
        correct++;
      }
    }
    const accuracy = (correct / this.data.length) * 100;
    this.accuracy = accuracy;
    document.getElementById('accValue')!.textContent = accuracy.toFixed(1) + '%';
  }
}
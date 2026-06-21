import type { ActivationType } from '../types';
import { activate, activateDerivative } from './activations';

export class NeuralNetwork {
  architecture: number[];
  activation: ActivationType;
  lr: number;
  weights: number[][][];
  biases: number[][];
  activations: number[][];
  zValues: number[][];

  constructor(architecture: number[], activation: ActivationType = 'tanh', lr: number = 0.03) {
    this.architecture = architecture;
    this.activation = activation;
    this.lr = lr;
    this.weights = [];
    this.biases = [];
    this.activations = [];
    this.zValues = [];
    this.initWeights();
  }

  initWeights(): void {
    this.weights = [];
    this.biases = [];
    for (let i = 0; i < this.architecture.length - 1; i++) {
      const rows = this.architecture[i + 1];
      const cols = this.architecture[i];
      const scale = Math.sqrt(2.0 / (cols + rows));
      const w: number[][] = [];
      for (let r = 0; r < rows; r++) {
        const row: number[] = [];
        for (let c = 0; c < cols; c++) {
          row.push((Math.random() * 2 - 1) * scale);
        }
        w.push(row);
      }
      this.weights.push(w);
      this.biases.push(new Array(rows).fill(0));
    }
  }

  forward(input: number[]): number[] {
    this.activations = [input.slice()];
    this.zValues = [input.slice()];
    let current = input.slice();

    for (let l = 0; l < this.weights.length; l++) {
      const w = this.weights[l];
      const b = this.biases[l];
      const z: number[] = [];
      const a: number[] = [];
      for (let j = 0; j < w.length; j++) {
        let sum = b[j];
        for (let k = 0; k < current.length; k++) {
          sum += w[j][k] * current[k];
        }
        z.push(sum);
        if (l === this.weights.length - 1) {
          a.push(1 / (1 + Math.exp(-Math.max(-500, Math.min(500, sum)))));
        } else {
          a.push(activate(sum, this.activation));
        }
      }
      this.zValues.push(z);
      this.activations.push(a);
      current = a;
    }
    return current;
  }

  backward(target: number[]): number {
    const L = this.weights.length;
    const output = this.activations[L];
    const deltas: number[][] = new Array(L);

    deltas[L - 1] = [];
    for (let j = 0; j < output.length; j++) {
      const o = output[j];
      deltas[L - 1].push(o - target[j]);
    }

    for (let l = L - 2; l >= 0; l--) {
      deltas[l] = [];
      for (let j = 0; j < this.weights[l].length; j++) {
        let sum = 0;
        for (let k = 0; k < this.weights[l + 1].length; k++) {
          sum += this.weights[l + 1][k][j] * deltas[l + 1][k];
        }
        deltas[l].push(sum * activateDerivative(this.zValues[l + 1][j], this.activation));
      }
    }

    for (let l = 0; l < L; l++) {
      for (let j = 0; j < this.weights[l].length; j++) {
        for (let k = 0; k < this.weights[l][j].length; k++) {
          this.weights[l][j][k] -= this.lr * deltas[l][j] * this.activations[l][k];
        }
        this.biases[l][j] -= this.lr * deltas[l][j];
      }
    }

    let loss = 0;
    for (let j = 0; j < output.length; j++) {
      const o = Math.max(1e-7, Math.min(1 - 1e-7, output[j]));
      loss += -(target[j] * Math.log(o) + (1 - target[j]) * Math.log(1 - o));
    }
    return loss / output.length;
  }

  train(input: number[], target: number[]): number {
    this.forward(input);
    return this.backward(target);
  }

  predict(input: number[]): number[] {
    return this.forward(input);
  }

  getParamCount(): number {
    let count = 0;
    for (let l = 0; l < this.weights.length; l++) {
      count += this.weights[l].length * this.weights[l][0].length + this.biases[l].length;
    }
    return count;
  }
}

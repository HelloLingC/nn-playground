export type ActivationType = 'relu' | 'sigmoid' | 'tanh' | 'leaky_relu';

export type DatasetType = 'xor' | 'circle' | 'spiral' | 'moons' | 'gaussian';

export interface DataPoint {
  x: number;
  y: number;
  label: number;
}
# Neural Network Playground

An interactive visualization tool for learning how neural networks work. Build, train, and observe a multi-layer perceptron in real time — watch decision boundaries form, loss curves descend, and neurons activate as the network learns.

Try it online: https://lycois.org/htmls/nn-playground/index.html

![Screenshot](images/chrome_NL4prkSvxD.png)

## Features

- **Real-time training** — Watch the network learn epoch by epoch, or run continuously at adjustable speed
- **Decision boundary visualization** — See the classification boundary evolve as training progresses
- **Network structure diagram** — Neurons glow with activation values; connections show weight magnitude and sign
- **Loss curve** — Track cross-entropy loss over time
- **7 guided scenarios** — Structured experiments covering key concepts like hidden layers, learning rates, dead neurons, activation functions, overfitting, and network capacity
- **5 datasets** — XOR, Concentric Circles, Double Spiral, Moons, Gaussian Clusters
- **4 activation functions** — ReLU, Sigmoid, Tanh, Leaky ReLU
- **Configurable hyperparameters** — Learning rate, training speed, noise level
- **Bilingual UI** — Chinese / English toggle with automatic language detection

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) 18+ 

### Install & Run

```bash
npm install
npm run dev
```

Open the URL shown by Vite (typically `http://localhost:5173`).

### Build for Production

```bash
npm run build
```

Static files are output to `dist/`. Serve them with any static file server.

### Network Architecture

The network is a standard feedforward MLP:

- **Input layer**: 2 neurons (x, y coordinates)
- **Hidden layers**: Configurable (1 or 2 hidden layers)
- **Output layer**: 1 neuron (sigmoid, binary classification)
- **Hidden activations**: User-selected (ReLU, Sigmoid, Tanh, Leaky ReLU)
- **Loss**: Binary cross-entropy
- **Optimizer**: Vanilla stochastic gradient descent

### Guided Scenarios

| Scenario | Key Question |
|---|---|
| Why does XOR need a hidden layer? | Can a 2-1 perceptron learn XOR? |
| What happens with a high learning rate? | Does training converge at lr=0.2? |
| Dead neurons in ReLU | Why do some neurons always output 0? |
| Activation function comparison | How do Sigmoid, Tanh, and ReLU differ? |
| The challenge of double spiral | Can a small network learn spiral classification? |
| Noise and overfitting | What does a large network learn under high noise? |
| Network capacity vs. task complexity | What happens when a simple network faces complex data? |

## Tech Stack

- **TypeScript** — Type-safe neural network implementation
- **Vite** — Fast dev server and bundler
- **Canvas 2D** — All visualizations rendered on `<canvas>` with no external graphics libraries
- **Zero runtime dependencies** — The neural network, visualizations, and i18n are all hand-written

## License

Private project.
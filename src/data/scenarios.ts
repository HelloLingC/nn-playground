import type { ActivationType, DatasetType } from '../types';
import type { Lang } from '../i18n';

export interface ScenarioConfig {
  dataset: DatasetType;
  architecture: number[];
  activation: ActivationType;
  lr: number;
  noise: number;
}

export interface Scenario {
  id: string;
  config: ScenarioConfig;
}

export const scenarios: Scenario[] = [
  {
    id: 'xor-hidden',
    config: {
      dataset: 'xor',
      architecture: [2, 1],
      activation: 'tanh',
      lr: 0.03,
      noise: 0,
    },
  },
  {
    id: 'learning-rate',
    config: {
      dataset: 'circle',
      architecture: [2, 6, 4, 1],
      activation: 'tanh',
      lr: 0.2,
      noise: 0,
    },
  },
  {
    id: 'relu-dead',
    config: {
      dataset: 'spiral',
      architecture: [2, 8, 4, 1],
      activation: 'relu',
      lr: 0.1,
      noise: 0,
    },
  },
  {
    id: 'activation-compare',
    config: {
      dataset: 'moons',
      architecture: [2, 6, 4, 1],
      activation: 'sigmoid',
      lr: 0.05,
      noise: 0,
    },
  },
  {
    id: 'spiral-capacity',
    config: {
      dataset: 'spiral',
      architecture: [2, 4, 1],
      activation: 'tanh',
      lr: 0.03,
      noise: 0,
    },
  },
  {
    id: 'noise-overfit',
    config: {
      dataset: 'gaussian',
      architecture: [2, 8, 8, 1],
      activation: 'tanh',
      lr: 0.03,
      noise: 0.15,
    },
  },
  {
    id: 'network-capacity',
    config: {
      dataset: 'circle',
      architecture: [2, 4, 1],
      activation: 'tanh',
      lr: 0.03,
      noise: 0,
    },
  },
];

export const scenarioText: Record<string, Record<Lang, { title: string; question: string; explanation: string; suggestion: string }>> = {
  'xor-hidden': {
    zh: {
      title: '为什么 XOR 需要隐藏层？',
      question: '没有隐藏层的感知机能学会 XOR 异或吗？',
      explanation: 'XOR 是经典的非线性可分问题。单层网络（2-1）只能画一条直线分割数据，无法拟合 XOR 的异或关系。加入隐藏层后，网络可以组合多个线性边界，实现非线性分类。',
      suggestion: '先用 2-1 结构训练，观察损失是否停滞。然后切换到 2-4-1，对比决策边界的变化。',
    },
    en: {
      title: 'Why does XOR need a hidden layer?',
      question: 'Can a perceptron without hidden layers learn XOR?',
      explanation: 'XOR is a classic non-linearly separable problem. A single-layer network (2-1) can only draw a single line to split the data, unable to fit XOR\'s exclusive-or relationship. With a hidden layer, the network can combine multiple linear boundaries to achieve non-linear classification.',
      suggestion: 'First train with 2-1 architecture and observe whether the loss stalls. Then switch to 2-4-1 and compare the decision boundary changes.',
    },
  },
  'learning-rate': {
    zh: {
      title: '学习率过大会怎样？',
      question: '学习率设为 0.2 时，训练还能收敛吗？',
      explanation: '学习率控制每次参数更新的步长。过大的学习率会让优化在最小值附近反复"跳跃"，损失剧烈震荡甚至发散，永远无法稳定收敛。过小的学习率则收敛极慢。',
      suggestion: '观察损失曲线是否剧烈跳动。然后将学习率调到 0.005，对比收敛过程的平稳程度。',
    },
    en: {
      title: 'What happens when the learning rate is too large?',
      question: 'Can training still converge when the learning rate is set to 0.2?',
      explanation: 'The learning rate controls the step size of each parameter update. A too-large learning rate causes optimization to repeatedly \'jump\' around the minimum, making the loss oscillate wildly or even diverge, never converging stably. A too-small learning rate converges extremely slowly.',
      suggestion: 'Observe whether the loss curve oscillates violently. Then set the learning rate to 0.005 and compare the smoothness of convergence.',
    },
  },
  'relu-dead': {
    zh: {
      title: 'ReLU 的死亡神经元',
      question: '为什么有些神经元训练后始终输出 0？',
      explanation: 'ReLU 在输入为负时梯度恒为 0。如果某神经元的权重使其对所有输入都输出负值，它将永远不再更新——这就是"死亡神经元"。Leaky ReLU 在负区间保留微小梯度，可缓解此问题。',
      suggestion: '训练一段时间，在网络结构图中寻找始终显示 0.0 的神经元。然后切换到 Leaky ReLU 重新训练对比。',
    },
    en: {
      title: 'Dead Neurons in ReLU',
      question: 'Why do some neurons always output 0 after training?',
      explanation: 'ReLU has a gradient of exactly 0 for negative inputs. If a neuron\'s weights cause it to output negative values for all inputs, it will never update again — this is the \'dead neuron\' problem. Leaky ReLU retains a small gradient in the negative region, mitigating this issue.',
      suggestion: 'Train for a while and look for neurons in the network diagram that always show 0.0. Then switch to Leaky ReLU and retrain to compare.',
    },
  },
  'activation-compare': {
    zh: {
      title: '激活函数如何影响训练？',
      question: 'Sigmoid、Tanh、ReLU 在相同任务下表现有何不同？',
      explanation: 'Sigmoid 输出 [0,1]，在深层网络中梯度容易逐层衰减（梯度消失），收敛缓慢。Tanh 输出 [-1,1]，零中心化，通常比 Sigmoid 更快。ReLU 在正区间梯度恒为 1，但可能有死亡神经元问题。',
      suggestion: '用 Sigmoid 训练并观察收敛速度。然后分别切换到 Tanh 和 ReLU，对比损失下降速率和最终精度。',
    },
    en: {
      title: 'How do activation functions affect training?',
      question: 'How do Sigmoid, Tanh, and ReLU differ on the same task?',
      explanation: 'Sigmoid outputs [0,1] and suffers from gradient vanishing in deep networks, leading to slow convergence. Tanh outputs [-1,1], is zero-centered, and is usually faster than Sigmoid. ReLU has a constant gradient of 1 in the positive region but may have dead neuron issues.',
      suggestion: 'Train with Sigmoid and observe convergence speed. Then switch to Tanh and ReLU respectively, comparing loss descent rate and final accuracy.',
    },
  },
  'spiral-capacity': {
    zh: {
      title: '双螺旋的挑战',
      question: '小网络能学会双螺旋分类吗？',
      explanation: '双螺旋是高度非线性的数据集，决策边界需要反复弯折。浅层或小容量网络的表达能力不足，无法拟合这种复杂边界，表现为损失停滞在较高水平。',
      suggestion: '先用 2-4-1 训练，观察决策边界是否过于简单。然后切换到 2-8-8-1，对比边界如何逐渐贴合螺旋形状。',
    },
    en: {
      title: 'The Challenge of Double Spiral',
      question: 'Can a small network learn double spiral classification?',
      explanation: 'Double spiral is a highly non-linear dataset whose decision boundary requires repeated folding. Shallow or small-capacity networks lack the expressive power to fit such complex boundaries, manifesting as loss stalling at a high level.',
      suggestion: 'First train with 2-4-1 and observe whether the decision boundary is too simple. Then switch to 2-8-8-1 and compare how the boundary gradually fits the spiral shape.',
    },
  },
  'noise-overfit': {
    zh: {
      title: '噪声与过拟合',
      question: '高噪声下，大网络会学到什么？',
      explanation: '当数据中混入噪声时，高容量网络可能"记住"噪声而非学到真实规律，表现为决策边界扭曲复杂。这就是过拟合——在训练集上精度高，但泛化能力差。',
      suggestion: '观察决策边界是否出现锯齿状不规则形状。然后切换到更小的 2-4-1 网络，对比边界是否更平滑。',
    },
    en: {
      title: 'Noise and Overfitting',
      question: 'What does a large network learn under high noise?',
      explanation: 'When noise is mixed into the data, a high-capacity network may \'memorize\' the noise rather than learn the true pattern, manifesting as a distorted and complex decision boundary. This is overfitting — high training accuracy but poor generalization.',
      suggestion: 'Observe whether the decision boundary shows jagged irregular shapes. Then switch to a smaller 2-4-1 network and compare whether the boundary is smoother.',
    },
  },
  'network-capacity': {
    zh: {
      title: '网络容量与任务复杂度',
      question: '简单网络在复杂数据上会怎样？',
      explanation: '网络容量（参数量）决定能拟合的函数复杂度。用小网络处理复杂数据会产生"欠拟合"——模型能力不足，无法捕捉数据中的模式。用大网络处理简单数据则可能过拟合。',
      suggestion: '先用 2-4-1 训练同心圆（简单任务），观察轻松收敛。然后切换到双螺旋数据集，观察同一网络是否力不从心。',
    },
    en: {
      title: 'Network Capacity and Task Complexity',
      question: 'What happens when a simple network faces complex data?',
      explanation: 'Network capacity (parameter count) determines the complexity of functions it can fit. Using a small network on complex data causes \'underfitting\' — the model lacks capacity to capture patterns in the data. Using a large network on simple data may overfit.',
      suggestion: 'First train 2-4-1 on concentric circles (simple task) and observe easy convergence. Then switch to the double spiral dataset and observe whether the same network struggles.',
    },
  },
};
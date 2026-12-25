// The starter model: a small neural network, 6 inputs → 16 tanh → 1 output, 129 numbers.
// It is pretrained on simulated students and is the same for everyone.
export const INPUTS = 6;
export const HIDDEN = 16;

/** Four one-hot seat values, difficulty, help level. */
export type Features = readonly number[];
export interface Weights {
  /** HIDDEN rows of INPUTS weights plus a bias. */
  w: number[][];
  /** HIDDEN weights plus a bias. */
  v: number[];
}

export const sigmoid = (x: number): number => 1 / (1 + Math.exp(-x));

export function starterLogit(net: Weights, x: Features): number {
  let out = net.v[HIDDEN];
  for (let j = 0; j < HIDDEN; j++) {
    let a = net.w[j][INPUTS];
    for (let k = 0; k < INPUTS; k++) a += net.w[j][k] * x[k];
    out += net.v[j] * Math.tanh(a);
  }
  return out;
}

export interface Example {
  x: Features;
  y: number;
}

/** Plain stochastic gradient descent on logistic loss. Used only by scripts/pretrain.ts and tests. */
export function trainStarter(data: readonly Example[], random: () => number, epochs = 3): Weights {
  const normal = () => Math.sqrt(-2 * Math.log(random() + 1e-12)) * Math.cos(2 * Math.PI * random());
  const w = Array.from({ length: HIDDEN }, () => Array.from({ length: INPUTS + 1 }, () => normal() * 0.4));
  const v = Array.from({ length: HIDDEN + 1 }, () => normal() * 0.2);
  const z = new Array<number>(HIDDEN);
  for (let e = 0; e < epochs; e++) {
    const rate = 0.03 / (1 + e);
    for (let i = 0; i < data.length; i++) {
      const { x, y } = data[Math.floor(random() * data.length)];
      let out = v[HIDDEN];
      for (let j = 0; j < HIDDEN; j++) {
        let a = w[j][INPUTS];
        for (let k = 0; k < INPUTS; k++) a += w[j][k] * x[k];
        z[j] = Math.tanh(a);
        out += v[j] * z[j];
      }
      const g = sigmoid(out) - y;
      for (let j = 0; j < HIDDEN; j++) {
        const gz = g * v[j] * (1 - z[j] * z[j]);
        v[j] -= rate * g * z[j];
        for (let k = 0; k < INPUTS; k++) w[j][k] -= rate * gz * x[k];
        w[j][INPUTS] -= rate * gz;
      }
      v[HIDDEN] -= rate * g;
    }
  }
  return { w, v };
}

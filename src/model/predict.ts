import modelData from './model.json' with { type: 'json' };

interface Tree {
  left: number[];
  right: number[];
  split: number[];
  cond: number[];
  defaultLeft: boolean[];
}

const trees = modelData.trees as Tree[];
const baseLogit = Math.log(modelData.baseScore / (1 - modelData.baseScore));

/**
 * Reproduces the pickled XGBClassifier's predict() for the four features:
 * [Pclass, Sex (0 = male, 1 = otherwise), Age, Embarked (0 = S, 1 = C, 2 = Q/other)].
 * Returns the predicted class, 0 or 1, like `model.predict([data])[0]`.
 */
export function predictSurvived(
  pclass: number,
  sex: number,
  age: number,
  embarked: number,
): number {
  const features = [pclass, sex, age, embarked];
  let sum = 0;
  for (const tree of trees) {
    let node = 0;
    while (tree.left[node] !== -1) {
      const feature = features[tree.split[node]];
      const condition = tree.cond[node];
      const goLeft = Number.isNaN(feature)
        ? tree.defaultLeft[node]
        : feature < condition;
      node = goLeft ? tree.left[node] : tree.right[node];
    }
    sum += tree.cond[node];
  }
  const margin = sum + baseLogit;
  const probability = 1 / (1 + Math.exp(-margin));
  return probability >= 0.5 ? 1 : 0;
}

/** The Python app's feature encoding from the raw form fields. */
export function predictionModel(
  pclass: string,
  sex: string,
  age: string,
  embarked: string,
): number {
  const sexValue = sex.toLowerCase() === 'male' ? 0 : 1;
  const embarkedLower = embarked.toLowerCase();
  const embarkedValue =
    embarkedLower === 's' ? 0 : embarkedLower === 'c' ? 1 : 2;
  return predictSurvived(parseFloat(pclass), sexValue, parseFloat(age), embarkedValue);
}

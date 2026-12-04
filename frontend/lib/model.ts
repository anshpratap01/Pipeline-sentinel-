import 'server-only';
import modelJson from './model/risk_model.json';

// Random Forest exported from prediction-service/risk_model.pkl by export_model_json.py.
// Each tree: l/r = child node indexes (-1 for a leaf), f = feature index,
// t = split threshold, p = probability of failure at that node.
interface Tree { l: number[]; r: number[]; f: number[]; t: number[]; p: number[] }
interface ExportedModel { features: string[]; threshold: number; trees: Tree[] }

const model = modelJson as ExportedModel;

export interface PrFeatures {
  lines_added: number;
  lines_deleted: number;
  files_changed: number;
  commits?: number;
  comments?: number;
  author_association?: string;
}

function toNumber(v: unknown): number {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
}

function buildRow(input: PrFeatures): number[] {
  const added = toNumber(input.lines_added);
  const deleted = toNumber(input.lines_deleted);
  const values: Record<string, number> = {
    lines_added: added,
    lines_deleted: deleted,
    files_changed: toNumber(input.files_changed),
    commits: toNumber(input.commits),
    comments: toNumber(input.comments),
    change_size: added + deleted,
    add_delete_ratio: added / (deleted + 1),
  };
  if (input.author_association) values[`author_${input.author_association}`] = 1;
  // scikit-learn casts inputs to float32 before walking the trees.
  return model.features.map((name) => Math.fround(values[name] ?? 0));
}

function walk(tree: Tree, row: number[]): number {
  let node = 0;
  while (tree.l[node] !== -1) {
    node = row[tree.f[node]] <= tree.t[node] ? tree.l[node] : tree.r[node];
  }
  return tree.p[node];
}

/** Probability (0-1) that the PR's CI run fails, same as the Flask service's risk_score. */
export function predictRisk(input: PrFeatures): number {
  const row = buildRow(input);
  let sum = 0;
  for (const tree of model.trees) sum += walk(tree, row);
  return Math.round((sum / model.trees.length) * 10000) / 10000;
}

export const RISK_THRESHOLD = model.threshold;

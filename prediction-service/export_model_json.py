"""Export the trained Random Forest to JSON so the Next.js app can run it without Python.

Usage (from prediction-service/):
    python export_model_json.py

Writes ../frontend/lib/model/risk_model.json. Re-run it after train_model.py.
"""
import json
import os

import joblib

OUT_PATH = os.path.join(os.path.dirname(__file__), '..', 'frontend', 'lib', 'model', 'risk_model.json')

model = joblib.load('risk_model.pkl')
feature_columns = list(joblib.load('feature_columns.pkl'))
threshold = float(joblib.load('optimal_threshold.pkl'))

if list(model.classes_) != [0, 1]:
    raise SystemExit(f'Expected binary classes [0, 1], got {model.classes_}')

trees = []
for est in model.estimators_:
    t = est.tree_
    probs = []
    for v in t.value[:, 0, :]:
        total = float(v.sum())
        probs.append(round(float(v[1]) / total, 10) if total else 0.0)
    trees.append({
        'l': t.children_left.tolist(),
        'r': t.children_right.tolist(),
        'f': t.feature.tolist(),
        't': [float(x) for x in t.threshold],
        'p': probs,
    })

os.makedirs(os.path.dirname(OUT_PATH), exist_ok=True)
with open(OUT_PATH, 'w', encoding='utf-8') as fh:
    json.dump({'features': feature_columns, 'threshold': threshold, 'trees': trees}, fh, separators=(',', ':'))

print(f'Wrote {len(trees)} trees to {os.path.abspath(OUT_PATH)} ({os.path.getsize(OUT_PATH) / 1024:.0f} KB)')

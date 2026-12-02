"""
Convert the trained Keras model (artifacts/cattle-predict/cattle_model.h5) to TensorFlow.js
so the website can run predictions in the browser.

Output: artifacts/cattle-ai/public/model/{model.json, *.bin, labels.json}
Usage:  python3 scripts/src/export_tfjs.py
"""
import os
import shutil
import sys
import tempfile
import types

# tensorflowjs imports tensorflow_decision_forests at import time but only needs it for
# decision-forest models. A stub avoids a heavy, version-conflicting dependency.
sys.modules.setdefault("tensorflow_decision_forests", types.ModuleType("tensorflow_decision_forests"))

import tensorflow as tf  # noqa: E402
from tensorflowjs.converters import convert_tf_saved_model  # noqa: E402

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
H5 = os.path.join(ROOT, "artifacts", "cattle-predict", "cattle_model.h5")
LABELS = os.path.join(ROOT, "artifacts", "cattle-predict", "labels.json")
OUT = os.path.join(ROOT, "artifacts", "cattle-ai", "public", "model")

for p in (H5, LABELS):
    if not os.path.exists(p):
        sys.exit(f"missing {p} — train the model first")

model = tf.keras.models.load_model(H5)
with tempfile.TemporaryDirectory() as tmp:
    saved = os.path.join(tmp, "saved_model")
    model.export(saved)
    shutil.rmtree(OUT, ignore_errors=True)
    os.makedirs(OUT)
    # float16 weights: ~half the download size with negligible accuracy loss
    convert_tf_saved_model(saved, OUT, quantization_dtype_map={"float16": "*"})

shutil.copy(LABELS, os.path.join(OUT, "labels.json"))
size = sum(os.path.getsize(os.path.join(OUT, f)) for f in os.listdir(OUT)) / 1e6
print(f"✅ TFJS model written to {OUT} ({size:.1f} MB)")

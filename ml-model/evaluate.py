#!/usr/bin/env python3
"""
EcoSort AI - Comprehensive Model Evaluation & Confusion Analysis
===============================================================
Fulfills Requirements #10 and #11:
- Evaluates a selected model on the existing test split
- Computes Test Accuracy, Precision, Recall, F1, Macro F1, Weighted F1
- Computes Per-Class metrics and full Confusion Matrix
- Generates all required evaluation artifacts under `evaluation_results/`:
  - confusion_matrix.png
  - per_class_metrics.png
  - classification_report.txt
  - evaluation_summary.json
- Performs automated deep-dive analysis on the 7 critical confusing pairs:
  1. Plastic vs Cardboard
  2. Paper vs Cardboard
  3. Glass vs Plastic
  4. Metal vs Plastic
  5. E-Waste vs Other
  6. Hazardous vs Other
  7. Organic vs Other
"""

import argparse
import sys
import json
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent
sys.path.insert(0, str(BASE_DIR))

MODEL_PATH = BASE_DIR / "models" / "mobilenetv3_run1" / "best_model.keras"
METADATA_PATH = BASE_DIR / "model" / "training_metadata.json"
SPLITS_FILE = BASE_DIR / "dataset_splits.json"
OUTPUT_DIR = BASE_DIR / "evaluation_results"
EXPECTED_TEST_SAMPLES = 509

CRITICAL_PAIRS = [
    ("plastic", "cardboard"),
    ("paper", "cardboard"),
    ("glass", "plastic"),
    ("metal", "plastic"),
    ("e_waste", "other"),
    ("hazardous", "other"),
    ("organic", "other"),
]

CONFUSION_EXPLANATIONS = {
    ("plastic", "cardboard"): {
        "reason": "Brown or matte rigid plastics (e.g. coffee cup lids, resin planters, molded plastic trays) share visual texture and reflectance with corrugated packaging.",
        "solution": "Add photos of colored plastic containers with specular highlights and branded cardboard with visible corrugated fluting edges."
    },
    ("paper", "cardboard"): {
        "reason": "Thin cereal packaging (chipboard/paperboard) visually bridges office paper and corrugated cardboard. Flattened boxes resemble stacks of paper.",
        "solution": "Capture close-ups of edge cross-sections (corrugated waves vs flat solid paper fibers) and clean printed text sheets."
    },
    ("glass", "plastic"): {
        "reason": "Clear PET plastic water bottles and transparent flint glass jars share optical transparency, refracted background light, and specular highlights.",
        "solution": "Capture plastic bottles with dented/crinkled plastic walls vs thick, rigid glass bases and threaded bottle necks with distinct rim geometry."
    },
    ("metal", "plastic"): {
        "reason": "Metallized plastic films (chip bags, foil pouches) and painted soda cans have overlapping reflective glares.",
        "solution": "Collect images of crushed aluminum cans showing metallic seam crimps, and include distinct non-metallized colored plastic polymers."
    },
    ("e_waste", "other"): {
        "reason": "Small cables, broken plastic device casings, and mixed connectors are often visually ambiguous compared to general household composite debris.",
        "solution": "Collect high-resolution smartphone shots of exposed circuit boards, gold-plated contacts, USB connectors, and port sockets."
    },
    ("hazardous", "other"): {
        "reason": "Cylindrical alkaline batteries or aerosol canisters without clear warning labels resemble small metal or plastic containers.",
        "solution": "Capture battery terminal contacts (+/- ends), hazardous symbol pictograms (flame, skull, corrosion), and spray nozzle caps."
    },
    ("organic", "other"): {
        "reason": "Decayed food waste, wet paper napkins, and stained fiber composites visually merge into non-descript organic/other textures.",
        "solution": "Photograph fresh and discarded fruit skins (bananas, citrus, apples), vegetable scraps, and distinct coffee grounds."
    }
}


def evaluate_test_set(model_path: Path = MODEL_PATH, output_dir: Path = OUTPUT_DIR):
    """Evaluate the selected Keras model on the existing test split."""
    model_path = Path(model_path)
    output_dir = Path(output_dir)

    print("=" * 75)
    print("🔬 ECOSORT AI: TEST SET EVALUATION")
    print("=" * 75)

    if model_path.suffix.lower() != ".keras":
        raise ValueError(f"Model path must point to a .keras file: {model_path}")
    if not model_path.is_file():
        raise FileNotFoundError(f"Model file not found: {model_path}")
    if not SPLITS_FILE.is_file():
        raise FileNotFoundError(f"Dataset split file not found: {SPLITS_FILE}")

    try:
        with SPLITS_FILE.open("r", encoding="utf-8") as file:
            splits = json.load(file)
    except (OSError, json.JSONDecodeError) as exc:
        raise ValueError(f"Could not read dataset split file {SPLITS_FILE}: {exc}") from exc

    test_samples = splits.get("test") if isinstance(splits, dict) else None
    if not isinstance(test_samples, list):
        raise ValueError(f"Dataset split file must contain a 'test' list: {SPLITS_FILE}")
    if len(test_samples) != EXPECTED_TEST_SAMPLES:
        raise ValueError(
            f"Expected {EXPECTED_TEST_SAMPLES} test samples in {SPLITS_FILE}, "
            f"found {len(test_samples)}."
        )

    from preprocess import (
        CANONICAL_CLASSES,
        DEFAULT_TARGET_SIZE,
        load_and_preprocess_image,
    )

    for index, sample in enumerate(test_samples):
        if not isinstance(sample, dict):
            raise ValueError(f"Invalid test record at index {index} in {SPLITS_FILE}.")
        label = sample.get("label")
        if not isinstance(label, int) or not 0 <= label < len(CANONICAL_CLASSES):
            raise ValueError(f"Invalid class label in test record {index}: {label!r}.")
        if not isinstance(sample.get("path"), str) or not sample["path"]:
            raise ValueError(f"Missing image path in test record {index}.")

    if output_dir.exists() and not output_dir.is_dir():
        raise NotADirectoryError(f"Evaluation output path is not a directory: {output_dir}")

    print(f"Loading {len(test_samples)} test images...")

    import tensorflow as tf
    from tensorflow import keras
    import numpy as np
    from sklearn.metrics import (
        accuracy_score,
        precision_recall_fscore_support,
        classification_report,
        confusion_matrix
    )
    import matplotlib
    matplotlib.use("Agg")
    import matplotlib.pyplot as plt

    # 2. Load Model
    model = keras.models.load_model(str(model_path))
    output_shape = model.output_shape
    if (
        isinstance(output_shape, list)
        or len(output_shape) != 2
        or output_shape[-1] != len(CANONICAL_CLASSES)
    ):
        raise ValueError(
            f"Model must output {len(CANONICAL_CLASSES)} class probabilities; "
            f"found output shape {output_shape!r}."
        )
    print(f"✅ Loaded model from: {model_path}")

    # 3. Preprocess and Predict
    y_true = []
    y_pred = []
    y_prob = []
    image_errors = []

    for index, s in enumerate(test_samples):
        sample_path = Path(s["path"])
        img_path = sample_path if sample_path.is_absolute() else BASE_DIR / sample_path
        if not img_path.is_file():
            message = f"Missing test image ({index + 1}/{len(test_samples)}): {img_path}"
            image_errors.append(message)
            print(f"❌ {message}")
            continue
        try:
            arr = load_and_preprocess_image(img_path, target_size=DEFAULT_TARGET_SIZE, preserve_aspect_ratio=True)
            batch = np.expand_dims(arr, axis=0)
            prediction = np.asarray(model.predict(batch, verbose=0))
            if prediction.shape != (1, len(CANONICAL_CLASSES)):
                raise ValueError(
                    f"Expected prediction shape (1, {len(CANONICAL_CLASSES)}), "
                    f"found {prediction.shape}."
                )
            probs = prediction[0]
            if not np.all(np.isfinite(probs)):
                raise ValueError("Model returned non-finite class probabilities.")
            pred_idx = int(np.argmax(probs))

            y_true.append(s["label"])
            y_pred.append(pred_idx)
            y_prob.append(probs)
        except Exception as e:
            message = f"Failed test image ({index + 1}/{len(test_samples)}): {img_path}: {e}"
            image_errors.append(message)
            print(f"❌ {message}")

    if image_errors or len(y_true) != EXPECTED_TEST_SAMPLES:
        details = "\n".join(image_errors)
        raise RuntimeError(
            f"Evaluation aborted: successfully evaluated {len(y_true)} of "
            f"{EXPECTED_TEST_SAMPLES} expected test samples."
            + (f"\nImage issues:\n{details}" if details else "")
        )

    y_true = np.array(y_true)
    y_pred = np.array(y_pred)
    y_prob = np.array(y_prob)

    # 4. Compute Comprehensive Metrics
    test_accuracy = float(accuracy_score(y_true, y_pred))
    prec_macro, rec_macro, f1_macro, _ = precision_recall_fscore_support(y_true, y_pred, average="macro", zero_division=0)
    prec_weighted, rec_weighted, f1_weighted, _ = precision_recall_fscore_support(y_true, y_pred, average="weighted", zero_division=0)

    # Per-class metrics
    prec_per_class, rec_per_class, f1_per_class, support_per_class = precision_recall_fscore_support(
        y_true, y_pred, labels=list(range(len(CANONICAL_CLASSES))), zero_division=0
    )

    # Compute per-class accuracy
    cm = confusion_matrix(y_true, y_pred, labels=list(range(len(CANONICAL_CLASSES))))
    per_class_acc = []
    for i in range(len(CANONICAL_CLASSES)):
        total_in_class = np.sum(cm[i, :])
        acc = (cm[i, i] / total_in_class) if total_in_class > 0 else 0.0
        per_class_acc.append(float(acc))

    # 5. Output Summary to Console
    print("\n" + "=" * 75)
    print("📊 OVERALL TEST METRICS")
    print("=" * 75)
    print(f" • Overall Test Accuracy : {test_accuracy*100:6.2f}%")
    print(f" • Macro Precision       : {prec_macro*100:6.2f}%")
    print(f" • Macro Recall          : {rec_macro*100:6.2f}%")
    print(f" • Macro F1-Score        : {f1_macro:8.4f}")
    print(f" • Weighted F1-Score     : {f1_weighted:8.4f}")
    print("-" * 75)
    print(f"{'Class':<14} | {'Precision':<10} | {'Recall':<10} | {'F1-Score':<10} | {'Accuracy':<10} | {'Support':<8}")
    print("-" * 75)

    per_class_table = {}
    for idx, c in enumerate(CANONICAL_CLASSES):
        p = float(prec_per_class[idx])
        r = float(rec_per_class[idx])
        f = float(f1_per_class[idx])
        a = per_class_acc[idx]
        sup = int(support_per_class[idx])
        per_class_table[c] = {
            "precision": round(p, 4),
            "recall": round(r, 4),
            "f1_score": round(f, 4),
            "accuracy": round(a, 4),
            "support": sup
        }
        print(f"{c.capitalize():<14} | {p*100:8.2f}%  | {r*100:8.2f}%  | {f:8.4f}   | {a*100:8.2f}%  | {sup:8d}")

    # 6. Save classification_report.txt
    report_text = classification_report(
        y_true,
        y_pred,
        labels=list(range(len(CANONICAL_CLASSES))),
        target_names=CANONICAL_CLASSES,
        digits=4,
        zero_division=0,
    )
    output_dir.mkdir(parents=True, exist_ok=True)
    with open(output_dir / "classification_report.txt", "w", encoding="utf-8") as f:
        f.write("ECOSORT AI - MODEL CLASSIFICATION REPORT\n")
        f.write("=" * 60 + "\n")
        f.write(f"Overall Accuracy: {test_accuracy*100:.2f}%\n")
        f.write(f"Macro F1 Score  : {f1_macro:.4f}\n")
        f.write(f"Weighted F1     : {f1_weighted:.4f}\n\n")
        f.write(report_text)
    print(f"\n✅ Exported classification report to: {output_dir / 'classification_report.txt'}")

    # 7. Generate & Save Confusion Matrix Plot
    plt.figure(figsize=(9, 8))
    plt.imshow(cm, interpolation="nearest", cmap=plt.cm.Blues)
    plt.title("EcoSort AI - Test Set Confusion Matrix (9 Waste Classes)", fontsize=14, pad=15)
    plt.colorbar()
    tick_marks = np.arange(len(CANONICAL_CLASSES))
    plt.xticks(tick_marks, [c.capitalize() for c in CANONICAL_CLASSES], rotation=45, ha="right", fontsize=10)
    plt.yticks(tick_marks, [c.capitalize() for c in CANONICAL_CLASSES], fontsize=10)

    # Label counts inside matrix cells
    thresh = cm.max() / 2.0 if cm.max() > 0 else 1.0
    for i in range(cm.shape[0]):
        for j in range(cm.shape[1]):
            val = cm[i, j]
            color = "white" if val > thresh else "black"
            plt.text(j, i, f"{val}", ha="center", va="center", color=color, fontweight="bold")

    plt.ylabel("True Class", fontsize=12)
    plt.xlabel("Predicted Class", fontsize=12)
    plt.tight_layout()
    cm_plot_path = output_dir / "confusion_matrix.png"
    plt.savefig(cm_plot_path, dpi=200)
    plt.close()
    print(f"✅ Exported confusion matrix plot to: {cm_plot_path}")

    # 8. Generate & Save Per-Class Metrics Bar Plot
    plt.figure(figsize=(11, 5))
    x = np.arange(len(CANONICAL_CLASSES))
    width = 0.25

    plt.bar(x - width, prec_per_class * 100, width, label="Precision", color="#3B82F6")
    plt.bar(x, rec_per_class * 100, width, label="Recall", color="#10B981")
    plt.bar(x + width, f1_per_class * 100, width, label="F1-Score", color="#F59E0B")

    plt.ylabel("Percentage (%)", fontsize=11)
    plt.title("EcoSort AI - Per-Class Precision, Recall, and F1 Performance", fontsize=13, pad=12)
    plt.xticks(x, [c.capitalize() for c in CANONICAL_CLASSES], rotation=30, ha="right")
    plt.ylim([0, 105])
    plt.grid(axis="y", linestyle="--", alpha=0.5)
    plt.legend(loc="lower right")
    plt.tight_layout()
    per_class_plot_path = output_dir / "per_class_metrics.png"
    plt.savefig(per_class_plot_path, dpi=200)
    plt.close()
    print(f"✅ Exported per-class metrics plot to: {per_class_plot_path}")

    # 9. Deep-Dive Confusion Analysis for Critical Pairs
    print("\n" + "=" * 75)
    print("🔍 ANALYSIS OF COMMONLY CONFUSED WASTE CLASSES")
    print("=" * 75)

    pair_findings = []
    for c1, c2 in CRITICAL_PAIRS:
        i1 = CANONICAL_CLASSES.index(c1)
        i2 = CANONICAL_CLASSES.index(c2)
        conf_1_to_2 = int(cm[i1, i2])
        conf_2_to_1 = int(cm[i2, i1])
        total_conf = conf_1_to_2 + conf_2_to_1

        info = CONFUSION_EXPLANATIONS.get((c1, c2), {"reason": "Visual similarity", "solution": "Add diverse photos"})
        item = {
            "pair": f"{c1.capitalize()} vs {c2.capitalize()}",
            "confusions_observed": total_conf,
            "c1_predicted_as_c2": conf_1_to_2,
            "c2_predicted_as_c1": conf_2_to_1,
            "root_cause": info["reason"],
            "recommended_actions": info["solution"]
        }
        pair_findings.append(item)

        print(f"\n📌 Pair: {item['pair']} (Total Confusions: {total_conf})")
        print(f"   • Why it occurs : {info['reason']}")
        print(f"   • Actionable Fix: {info['solution']}")

    # 10. Save evaluation_summary.json
    summary = {
        "model_path": str(model_path.resolve()),
        "model_name": model.name,
        "model_file_name": model_path.name,
        "successfully_evaluated_test_samples": len(y_true),
        "test_metrics": {
            "accuracy": round(test_accuracy, 4),
            "macro_precision": round(float(prec_macro), 4),
            "macro_recall": round(float(rec_macro), 4),
            "macro_f1": round(float(f1_macro), 4),
            "weighted_f1": round(float(f1_weighted), 4),
            "total_test_samples": len(y_true)
        },
        "per_class_metrics": per_class_table,
        "confusion_matrix": cm.tolist(),
        "confusion_pair_analysis": pair_findings
    }

    with open(output_dir / "evaluation_summary.json", "w", encoding="utf-8") as f:
        json.dump(summary, f, indent=2)
    print(f"\n✅ Exported evaluation summary to: {output_dir / 'evaluation_summary.json'}")

    return summary


def build_argument_parser():
    parser = argparse.ArgumentParser(
        description="Evaluate a Keras model on the existing EcoSort AI test split."
    )
    parser.add_argument(
        "--model",
        type=Path,
        default=MODEL_PATH,
        help="Path to a .keras model file (default: models/mobilenetv3_run1/best_model.keras).",
    )
    parser.add_argument(
        "--output-dir",
        type=Path,
        default=OUTPUT_DIR,
        help="Directory for this model's evaluation reports (default: evaluation_results).",
    )
    return parser


if __name__ == "__main__":
    args = build_argument_parser().parse_args()
    model_path = args.model if args.model.is_absolute() else BASE_DIR / args.model
    output_dir = args.output_dir if args.output_dir.is_absolute() else BASE_DIR / args.output_dir
    evaluate_test_set(model_path=model_path, output_dir=output_dir)

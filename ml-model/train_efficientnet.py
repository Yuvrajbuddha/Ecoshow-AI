#!/usr/bin/env python3
"""Train an EfficientNetB0 waste classifier using the existing dataset split."""

import argparse
import json
import math
import sys
from datetime import datetime
from pathlib import Path
from typing import Any, Dict, List, Tuple

BASE_DIR = Path(__file__).resolve().parent
if str(BASE_DIR) not in sys.path:
    sys.path.insert(0, str(BASE_DIR))

import train as train_helpers

CANONICAL_CLASSES = train_helpers.CANONICAL_CLASSES
INPUT_SHAPE = (224, 224, 3)
FINE_TUNE_LAYERS = 40
L2_REGULARIZATION = 1e-4


def _read_existing_splits(dataset_dir: Path) -> Dict[str, Any]:
    """Require and validate the existing split file; never create a replacement."""
    split_file = BASE_DIR / "dataset_splits.json"
    dataset_sidecar = dataset_dir.parent / "dataset_splits.json"
    if dataset_sidecar.exists() and dataset_sidecar.resolve() != split_file.resolve():
        raise ValueError(
            "The shared split loader would select a different dataset_splits.json "
            f"({dataset_sidecar}). Remove the ambiguity or use the ml-model dataset."
        )
    if not split_file.is_file():
        raise FileNotFoundError(
            f"Required existing split file was not found: {split_file}. "
            "This script will not generate a replacement split."
        )

    try:
        with split_file.open("r", encoding="utf-8") as file:
            splits = json.load(file)
    except (OSError, json.JSONDecodeError) as exc:
        raise ValueError(f"Could not read existing split file {split_file}: {exc}") from exc

    for split_name in ("train", "val", "test"):
        samples = splits.get(split_name) if isinstance(splits, dict) else None
        if not isinstance(samples, list):
            raise ValueError(
                f"{split_file} must contain a '{split_name}' list; refusing to resplit."
            )
        for index, sample in enumerate(samples):
            if not isinstance(sample, dict):
                raise ValueError(f"Invalid {split_name} record at index {index}.")
            if not isinstance(sample.get("path"), str) or not sample["path"]:
                raise ValueError(f"Missing image path in {split_name} record {index}.")
            category = sample.get("category")
            label = sample.get("label")
            if category not in CANONICAL_CLASSES:
                raise ValueError(
                    f"Unknown class {category!r} in {split_name} record {index}."
                )
            if not isinstance(label, int) or label != CANONICAL_CLASSES.index(category):
                raise ValueError(
                    f"Invalid class label in {split_name} record {index}: "
                    f"{category!r} has label {label!r}."
                )
    return splits


def _normalized_split_signature(
    samples: List[Dict[str, Any]], dataset_dir: Path
) -> List[Tuple[str, str, int, str]]:
    """Match the helper's path resolution so fallback-generated splits are rejected."""
    signature = []
    for sample in samples:
        original_path = Path(sample["path"])
        normalized_path = str(original_path)
        if not original_path.is_absolute():
            candidates = (
                dataset_dir.parent / original_path,
                BASE_DIR / original_path,
                dataset_dir / original_path.name,
            )
            for candidate in candidates:
                if candidate.exists():
                    normalized_path = str(candidate)
                    break
        signature.append(
            (
                normalized_path,
                sample.get("category", ""),
                sample["label"],
                sample.get("filename", ""),
            )
        )
    return signature


def _load_existing_splits(
    dataset_dir: Path, metadata_spec: Dict[str, Any]
) -> Dict[str, List[Dict[str, Any]]]:
    """Load splits through the shared helper and verify it used the existing file."""
    expected = _read_existing_splits(dataset_dir)
    loaded = train_helpers.scan_and_split_dataset(dataset_dir, metadata_spec)
    for split_name in ("train", "val", "test"):
        if _normalized_split_signature(expected[split_name], dataset_dir) != (
            _normalized_split_signature(loaded[split_name], dataset_dir)
        ):
            raise RuntimeError(
                f"The shared split loader did not preserve the existing "
                f"'{split_name}' split; refusing to train."
            )
    return loaded


def build_efficientnetb0_model(
    num_classes: int = len(CANONICAL_CLASSES), dropout_rate: float = 0.3
):
    """Build the ImageNet EfficientNetB0 backbone and EcoSort classification head."""
    from tensorflow.keras import layers, models, regularizers
    from tensorflow.keras.applications import EfficientNetB0

    inputs = layers.Input(shape=INPUT_SHAPE, name="image_input")
    backbone = EfficientNetB0(
        include_top=False,
        weights="imagenet",
        input_shape=INPUT_SHAPE,
        pooling=None,
    )
    backbone.trainable = False

    # EfficientNetB0 includes its own input rescaling; preserve the loader's 0-255 values.
    features = backbone(inputs)
    x = layers.GlobalAveragePooling2D(name="global_avg_pool")(features)
    x = layers.BatchNormalization(name="head_batch_norm")(x)
    x = layers.Dense(
        256,
        activation="relu",
        kernel_regularizer=regularizers.l2(L2_REGULARIZATION),
        name="head_dense_256",
    )(x)
    x = layers.Dropout(dropout_rate, name="head_dropout")(x)
    outputs = layers.Dense(
        num_classes,
        activation="softmax",
        dtype="float32",
        name="waste_probabilities",
    )(x)

    model = models.Model(inputs=inputs, outputs=outputs, name="EcoSort_EfficientNetB0")
    expected_output_shape = (None, len(CANONICAL_CLASSES))
    if model.output_shape != expected_output_shape:
        raise ValueError(
            f"Unexpected model output shape {model.output_shape}; "
            f"expected {expected_output_shape}."
        )
    return model, backbone


def _validate_settings(
    epochs_p1: int,
    epochs_p2: int,
    batch_size: int,
    lr_p1: float,
    lr_p2: float,
    dropout: float,
    augmentation_strength: float,
) -> None:
    if epochs_p1 <= 0 or epochs_p2 <= 0 or batch_size <= 0:
        raise ValueError("Epoch counts and batch size must be positive.")
    if not math.isfinite(lr_p1) or lr_p1 <= 0:
        raise ValueError("Phase 1 learning rate must be a positive finite number.")
    if not math.isfinite(lr_p2) or lr_p2 <= 0:
        raise ValueError("Phase 2 learning rate must be a positive finite number.")
    if not 0.0 <= dropout < 1.0:
        raise ValueError("Dropout must be in the range [0, 1).")
    if not math.isfinite(augmentation_strength) or augmentation_strength < 0:
        raise ValueError("Augmentation strength must be a non-negative finite number.")


def train_pipeline(
    dataset_dir: Path,
    metadata_file: Path,
    model_dir: Path,
    epochs_p1: int = 10,
    epochs_p2: int = 12,
    batch_size: int = 16,
    lr_p1: float = 0.0005,
    lr_p2: float = 0.00001,
    dropout: float = 0.3,
    augmentation_strength: float = 1.0,
    overwrite: bool = False,
) -> Dict[str, Any]:
    """Train and save the best validation-accuracy EfficientNetB0 checkpoint."""
    _validate_settings(
        epochs_p1,
        epochs_p2,
        batch_size,
        lr_p1,
        lr_p2,
        dropout,
        augmentation_strength,
    )

    if model_dir.exists() and not overwrite:
        raise FileExistsError(
            f"Output directory already exists: {model_dir}. "
            "Choose a new --model-dir or pass --overwrite to confirm replacement."
        )
    if model_dir.exists() and not model_dir.is_dir():
        raise NotADirectoryError(f"Output path is not a directory: {model_dir}")

    tf, keras = train_helpers.check_dependencies()
    import numpy as np

    gpus = tf.config.list_physical_devices("GPU")
    print(f"GPU availability: {len(gpus)} GPU(s) detected.")
    if gpus:
        for gpu in gpus:
            print(f"  - {gpu.name}")

    metadata_spec = train_helpers.load_dataset_metadata_spec(metadata_file)
    splits = _load_existing_splits(dataset_dir, metadata_spec)
    train_samples = splits["train"]
    val_samples = splits["val"]
    split_counts = {
        "train": len(train_samples),
        "val": len(val_samples),
        "test": len(splits["test"]),
    }
    if not train_samples:
        raise ValueError(f"No training samples found in {dataset_dir}.")
    if not val_samples:
        raise ValueError("The existing validation split is empty; cannot select a model.")

    class_weights = train_helpers.compute_class_weights(train_samples, metadata_spec)
    train_ds = train_helpers.create_tf_dataset(
        train_samples,
        batch_size,
        is_training=True,
        augmentation_strength=augmentation_strength,
    )
    val_ds = train_helpers.create_tf_dataset(
        val_samples,
        batch_size,
        is_training=False,
    )

    model_dir.mkdir(parents=True, exist_ok=True)
    checkpoint_path = model_dir / "best_model.keras"
    model, backbone = build_efficientnetb0_model(
        num_classes=len(CANONICAL_CLASSES),
        dropout_rate=dropout,
    )

    checkpoint_p1 = keras.callbacks.ModelCheckpoint(
        filepath=str(checkpoint_path),
        monitor="val_accuracy",
        mode="max",
        save_best_only=True,
        verbose=1,
    )
    early_stopping_p1 = keras.callbacks.EarlyStopping(
        monitor="val_accuracy",
        mode="max",
        patience=4,
        restore_best_weights=True,
        verbose=1,
    )
    reduce_lr_p1 = keras.callbacks.ReduceLROnPlateau(
        monitor="val_loss",
        factor=0.2,
        patience=2,
        min_lr=1e-6,
        verbose=1,
    )

    print("\n[PHASE 1] Training classification head with the backbone frozen.")
    model.compile(
        optimizer=keras.optimizers.Adam(learning_rate=lr_p1),
        loss=keras.losses.SparseCategoricalCrossentropy(),
        metrics=["accuracy"],
    )
    history_p1 = model.fit(
        train_ds,
        validation_data=val_ds,
        epochs=epochs_p1,
        class_weight=class_weights,
        callbacks=[checkpoint_p1, early_stopping_p1, reduce_lr_p1],
        verbose=1,
    )

    p1_accuracies = history_p1.history.get("val_accuracy", [])
    finite_p1_accuracies = [float(value) for value in p1_accuracies if math.isfinite(value)]
    if not finite_p1_accuracies:
        raise RuntimeError("Phase 1 produced no finite validation accuracy for checkpointing.")
    best_p1_accuracy = max(finite_p1_accuracies)

    print(f"\n[PHASE 2] Fine-tuning the top {FINE_TUNE_LAYERS} backbone layers.")
    backbone.trainable = True
    for layer in backbone.layers:
        layer.trainable = False
    for layer in backbone.layers[-FINE_TUNE_LAYERS:]:
        if not isinstance(layer, keras.layers.BatchNormalization):
            layer.trainable = True

    checkpoint_p2 = keras.callbacks.ModelCheckpoint(
        filepath=str(checkpoint_path),
        monitor="val_accuracy",
        mode="max",
        save_best_only=True,
        initial_value_threshold=best_p1_accuracy,
        verbose=1,
    )
    early_stopping_p2 = keras.callbacks.EarlyStopping(
        monitor="val_accuracy",
        mode="max",
        patience=5,
        restore_best_weights=True,
        verbose=1,
    )
    reduce_lr_p2 = keras.callbacks.ReduceLROnPlateau(
        monitor="val_loss",
        factor=0.2,
        patience=2,
        min_lr=1e-7,
        verbose=1,
    )

    model.compile(
        optimizer=keras.optimizers.Adam(learning_rate=lr_p2),
        loss=keras.losses.SparseCategoricalCrossentropy(),
        metrics=["accuracy"],
    )
    history_p2 = model.fit(
        train_ds,
        validation_data=val_ds,
        epochs=epochs_p2,
        class_weight=class_weights,
        callbacks=[checkpoint_p2, early_stopping_p2, reduce_lr_p2],
        verbose=1,
    )

    if not checkpoint_path.is_file():
        raise RuntimeError(
            f"No best-model checkpoint was created at {checkpoint_path}; "
            "validation accuracy may have been invalid."
        )
    try:
        model = keras.models.load_model(str(checkpoint_path))
    except Exception as exc:
        raise RuntimeError(
            f"Could not load the best checkpoint from {checkpoint_path}: {exc}"
        ) from exc

    val_loss, val_accuracy = model.evaluate(val_ds, verbose=0)
    total_params = int(model.count_params())
    trainable_params = int(sum(np.prod(weight.shape) for weight in model.trainable_weights))
    class_mapping = {
        "classes": CANONICAL_CLASSES,
        "id_to_class": {
            str(index): class_name
            for index, class_name in enumerate(CANONICAL_CLASSES)
        },
        "class_to_id": {
            class_name: index
            for index, class_name in enumerate(CANONICAL_CLASSES)
        },
        "num_classes": len(CANONICAL_CLASSES),
    }

    model.save(str(checkpoint_path))
    with (model_dir / "class_names.json").open("w", encoding="utf-8") as file:
        json.dump(CANONICAL_CLASSES, file, indent=2)
    with (model_dir / "class_mapping.json").open("w", encoding="utf-8") as file:
        json.dump(class_mapping, file, indent=2)

    split_metadata = splits.get("metadata", {})
    training_metadata = {
        "model_name": "EcoSort AI",
        "model_architecture": "EfficientNetB0",
        "architecture": {
            "backbone": "EfficientNetB0",
            "weights": "ImageNet",
            "include_top": False,
            "input_shape": list(INPUT_SHAPE),
            "global_pooling": "GlobalAveragePooling2D",
            "head_batch_normalization": True,
            "dense_units": 256,
            "dense_activation": "relu",
            "dense_l2_regularization": L2_REGULARIZATION,
            "dropout": dropout,
            "output_activation": "softmax",
            "num_classes": len(CANONICAL_CLASSES),
            "preprocessing": (
                "Input remains float32 in [0, 255]; EfficientNetB0 internal "
                "Rescaling is used. No external preprocess_input or rescaling."
            ),
        },
        "input_size": list(INPUT_SHAPE),
        "total_parameters": total_params,
        "trainable_parameters": trainable_params,
        "non_trainable_parameters": total_params - trainable_params,
        "class_names": CANONICAL_CLASSES,
        "class_mapping": class_mapping["class_to_id"],
        "class_weights": {
            CANONICAL_CLASSES[index]: weight
            for index, weight in class_weights.items()
        },
        "training_settings": {
            "optimizer": "Adam",
            "phase1": {
                "max_epochs": epochs_p1,
                "learning_rate": lr_p1,
                "backbone_trainable": False,
            },
            "phase2": {
                "max_epochs": epochs_p2,
                "learning_rate": lr_p2,
                "unfrozen_top_backbone_layers": FINE_TUNE_LAYERS,
                "batch_normalization_frozen": True,
            },
            "batch_size": batch_size,
            "augmentation_strength": augmentation_strength,
            "checkpoint_selection": "highest validation accuracy across both phases",
        },
        "training_epochs": {
            "phase1": len(history_p1.history.get("loss", [])),
            "phase2": len(history_p2.history.get("loss", [])),
        },
        "dataset_split": {
            "source": "dataset_splits.json",
            "random_seed": split_metadata.get("random_seed"),
            "ratios": {
                "train": split_metadata.get("train_ratio"),
                "val": split_metadata.get("val_ratio"),
                "test": split_metadata.get("test_ratio"),
            },
            "counts": split_counts,
        },
        "validation_metrics": {
            "accuracy": float(val_accuracy),
            "loss": float(val_loss),
        },
        "training_date": datetime.now().isoformat(),
    }
    with (model_dir / "training_metadata.json").open("w", encoding="utf-8") as file:
        json.dump(training_metadata, file, indent=2)

    print(f"\nSaved best checkpoint and metadata to: {model_dir.resolve()}")
    print(
        f"Validation accuracy: {float(val_accuracy):.4f}; "
        f"validation loss: {float(val_loss):.4f}"
    )
    print("Test split was not used for training or evaluation.")
    return training_metadata


def build_argument_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(
        description="Two-phase EfficientNetB0 transfer learning for EcoSort AI."
    )
    parser.add_argument("--dataset-dir", type=str, default=None, help="Path to dataset/.")
    parser.add_argument(
        "--metadata", type=str, default=None, help="Path to dataset_metadata.json."
    )
    parser.add_argument(
        "--model-dir",
        type=str,
        default=str(BASE_DIR / "models" / "efficientnetb0_run1"),
        help="Output directory (default: models/efficientnetb0_run1/).",
    )
    parser.add_argument("--epochs-p1", type=int, default=10, help="Phase 1 maximum epochs.")
    parser.add_argument("--epochs-p2", type=int, default=12, help="Phase 2 maximum epochs.")
    parser.add_argument("--batch-size", type=int, default=16, help="Training batch size.")
    parser.add_argument("--lr-p1", type=float, default=0.0005, help="Phase 1 Adam learning rate.")
    parser.add_argument("--lr-p2", type=float, default=0.00001, help="Phase 2 Adam learning rate.")
    parser.add_argument("--dropout", type=float, default=0.3, help="Classification-head dropout.")
    parser.add_argument(
        "--strength",
        type=float,
        default=1.0,
        help="Training augmentation strength multiplier.",
    )
    parser.add_argument(
        "--overwrite",
        action="store_true",
        help="Explicitly allow writing into an existing output directory.",
    )
    return parser


def main() -> None:
    parser = build_argument_parser()
    args = parser.parse_args()
    dataset_dir, metadata_file, model_dir = train_helpers.resolve_paths(
        args.dataset_dir,
        args.metadata,
        args.model_dir,
    )
    train_pipeline(
        dataset_dir=dataset_dir,
        metadata_file=metadata_file,
        model_dir=model_dir,
        epochs_p1=args.epochs_p1,
        epochs_p2=args.epochs_p2,
        batch_size=args.batch_size,
        lr_p1=args.lr_p1,
        lr_p2=args.lr_p2,
        dropout=args.dropout,
        augmentation_strength=args.strength,
        overwrite=args.overwrite,
    )


if __name__ == "__main__":
    main()

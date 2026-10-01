"""
storage.py — Sauvegarde des images (originale + Grad-CAM) sur disque local.

Sprint 2 : stockage simple sur volume Docker monté (pas de MinIO/S3 pour
l'instant, cohérent avec la contrainte RAM du poste de dev — on ajoutera
un vrai stockage objet seulement si le besoin se confirme).
"""

import uuid
from pathlib import Path

import numpy as np
from PIL import Image

STORAGE_DIR = Path("/app/storage/predictions")
STORAGE_DIR.mkdir(parents=True, exist_ok=True)


def save_prediction_images(
    pil_image: Image.Image, gradcam_array: np.ndarray | None
) -> tuple[str, str | None]:
    """
    Sauvegarde l'image originale (toujours, même si l'image est rejetée —
    utile pour l'audit et l'amélioration future du modèle) et l'overlay
    Grad-CAM (seulement si fourni, càd si le diagnostic a réussi).

    Returns:
        (image_path, gradcam_path) — chemins absolus dans le conteneur,
        stockés tels quels en base.
    """
    prediction_id = str(uuid.uuid4())
    prediction_dir = STORAGE_DIR / prediction_id
    prediction_dir.mkdir(parents=True, exist_ok=True)

    image_path = prediction_dir / "original.jpg"
    pil_image.save(image_path, format="JPEG", quality=90)

    gradcam_path = None
    if gradcam_array is not None:
        gradcam_path = prediction_dir / "gradcam.jpg"
        Image.fromarray(gradcam_array).save(gradcam_path, format="JPEG", quality=90)

    return str(image_path), (str(gradcam_path) if gradcam_path else None)
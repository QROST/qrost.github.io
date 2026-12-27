"""Calculate the nine illustrative noise overlays for P28 (NumPy and OpenCV).

Use precomputed percentages so file:// playback never needs canvas pixel access.
The percentages express relative differences, not historical model settings.
"""
from pathlib import Path

import cv2 as cv
import numpy as np


def distance(a, b, side):
    """RGB structural dissimilarity at one scale, emphasizing local detail."""
    def blur(field):
        return cv.GaussianBlur(field, (11, 11), 1.5)

    x, y = (cv.resize(img, (side, side), interpolation=cv.INTER_AREA) for img in (a, b))
    u, v = blur(x), blur(y)
    variance = blur(x*x) - u*u + blur(y*y) - v*v
    luminance = (2*u*v + .01**2) / (u*u + v*v + .01**2)
    structure = (2*(blur(x*y) - u*v) + .03**2) / (variance + .03**2)
    difference = 1 - (luminance * structure).mean(axis=2)
    # Uniform studio backgrounds would otherwise outweigh changes to the timber.
    contrast = np.sqrt(np.maximum(0, variance.mean(axis=2)))
    detailed = np.average(difference, weights=contrast) if contrast.any() else difference.mean()
    return (difference.mean() + detailed) / 2


if __name__ == '__main__':
    root = Path(__file__).resolve().parents[1] / 'assets/img/works'
    images = [cv.imread(str(root / f'studio-wood-{i:02}.webp')).astype(float)/255
              for i in range(1, 11)]
    scores = np.array([np.mean([distance(a, b, side) for side in (64, 128, 256)])
                       for a, b in zip(images, images[1:])])
    # At both ends, keep the grain and the original silhouette visible.
    levels = np.interp(scores, [scores.min(), scores.max()], [35, 80])
    print('noisePercent:', np.rint(levels).astype(int).tolist())

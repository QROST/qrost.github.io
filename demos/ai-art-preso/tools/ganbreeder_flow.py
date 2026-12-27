"""Build the 23-image GANbreeder loop from the original 512 px plates.

Optional authoring tool. The deck plays a self-contained H.264 export.
Python 3.10+, NumPy, OpenCV and FFmpeg with libx264 are needed to regenerate it.
"""
from __future__ import annotations

import argparse
from pathlib import Path
import subprocess
from tempfile import TemporaryDirectory

import cv2 as cv
import numpy as np


SIZE, COUNT, FPS, STEPS = 512, 23, 24, 48
Y, X = np.mgrid[:SIZE, :SIZE].astype(np.float32)
GRID = np.dstack((X, Y))
# Each row maps a landmark (x, y) to its position in the next plate.
# Cornices, doors, spires and the skyline keep their identity across changes
# in lighting, shape and scale that confuse local pixel matching.
LANDMARKS = {
    1: [(85,60,81,103),(425,60,422,103),(153,106,151,133),(315,107,310,133),
        (155,259,151,258),(366,259,366,260),(253,233,249,222),(155,379,152,375),(360,380,360,378)],
    2: [(80,105,60,154),(421,106,430,151),(149,141,139,181),(304,142,313,181),
        (147,251,151,259),(314,261,313,260),(248,307,251,308),(89,385,70,385),(419,383,438,381)],
    3: [(245,55,218,12),(63,152,80,53),(435,152,429,53),(151,206,151,163),
        (307,206,316,163),(150,261,153,276),(371,261,366,277),(250,319,265,310),(248,386,262,393)],
    4: [(81,55,83,57),(429,55,427,55),(152,163,149,152),(320,165,320,151),
        (203,207,203,211),(307,206,307,212),(259,275,255,293),(150,382,155,416),(368,386,339,414)],
    5: [(234,78,265,18),(149,153,195,149),(322,152,329,129),(156,212,194,181),
        (315,211,348,161),(241,285,253,251),(251,372,263,321),(158,419,153,359),
        (334,418,372,354),(249,446,251,390)],
    6: [(250,6,267,9),(184,91,226,100),(327,78,311,82),(178,164,194,190),
        (376,132,346,184),(269,218,261,265),(267,323,262,351),(158,368,190,364),(362,354,343,362)],
    7: [(271,17,274,17),(266,88,266,89),(268,168,267,164),(194,193,202,224),
        (346,187,332,225),(264,270,261,270),(261,333,250,334),(198,364,202,366),(338,365,333,365)],
    8: [(275,15,251,8),(265,93,251,87),(265,162,249,164),(202,225,197,219),
        (347,233,280,220),(265,274,243,233),(248,333,235,274),(259,370,244,286),
        (222,453,230,330),(285,453,265,330),(139,395,141,320),(350,385,336,316)],
    9: [(251,78,242,117),(202,220,196,225),(281,220,284,227),(242,234,238,246),
        (242,333,236,334),(65,217,79,230),(68,339,61,340),(397,332,374,337)],
    10: [(242,115,241,141),(195,225,198,228),(284,227,278,226),(236,331,241,333),
         (82,203,97,199),(359,176,355,176),(359,339,358,341)],
    14: [(241,141,238,141),(197,226,203,228),(277,225,274,226),(241,331,242,335),
         (149,325,149,328),(359,217,356,222),(354,344,358,345)],
    16: [(243,142,244,60),(214,220,216,194),(284,218,290,194),(200,280,216,282),
         (266,284,285,281),(191,330,217,335),(279,331,289,335),(357,223,379,215),(372,353,388,330)],
    17: [(244,60,252,60),(215,192,208,201),(294,191,302,204),(260,281,257,269),
         (217,335,217,337),(287,334,291,335),(375,244,374,239)],
    18: [(251,84,254,97),(208,201,225,202),(302,203,309,210),(254,271,266,279),
         (215,333,234,341),(291,335,296,341),(362,237,348,241)],
    19: [(256,114,252,105),(224,204,207,213),(305,208,293,211),(265,271,245,256),
         (236,343,205,332),(297,342,286,329),(338,240,325,219)],
    20: [(238,143,209,152),(281,142,272,148),(194,210,190,203),(293,208,305,200),
         (244,235,245,223),(244,274,244,249),(195,324,173,289),(290,320,293,290),
         (388,248,389,235),(389,320,393,310)],
    21: [(185,202,172,201),(296,200,300,182),(244,223,240,238),(245,251,245,275),
         (176,290,178,295),(295,291,289,292),(384,246,369,238),(374,305,378,301)],
    22: [(150,204,147,219),(183,201,182,212),(292,174,293,191),(234,249,231,245),
         (267,247,265,246),(233,276,232,274),(150,291,145,298),(284,290,285,295),
         (352,219,347,215),(348,279,353,284),(438,291,407,298)],
    23: [(204,87,211,10),(151,159,118,57),(225,146,269,57),(145,214,81,165),
         (219,210,247,171),(388,224,424,165),(181,246,147,259),(317,248,342,259),
         (247,262,250,336),(142,298,82,386),(264,293,255,386),(401,297,420,386)],
}


def blur(a, sigma):
    return cv.GaussianBlur(a, (0, 0), sigma)


def sample(a, coordinates, interpolation=cv.INTER_LINEAR):
    return cv.remap(a, coordinates, None, interpolation, borderMode=cv.BORDER_REFLECT_101)


def scaffold(pair):
    """Fit a regularized thin-plate spline in the common mid-frame."""
    if pair not in LANDMARKS:
        return np.zeros_like(GRID)
    points = list(LANDMARKS[pair])
    for k in range(0, SIZE, 64):
        for x, y in [(k,0),(511,k),(511-k,511),(0,511-k)]:
            points.append((x,y,x,y))
    a, b = np.split(np.array(points, np.float64), 2, axis=1)
    mid = (a+b) / (2*SIZE)

    def kernel(x):
        r2 = ((x[:,None] - mid)**2).sum(axis=2)
        return r2 * np.log(r2 + 1e-12)

    # Resample a coarse spline because landmarks describe large-scale motion.
    n = len(mid)
    basis = np.column_stack((np.ones(n),mid))
    system = np.block([[kernel(mid) + np.eye(n)*.004, basis],
                       [basis.T, np.zeros((3,3))]])
    weights = np.linalg.solve(system, np.vstack((b-a, np.zeros((3,2)))))
    xy = cv.resize(GRID,(64,64),interpolation=cv.INTER_AREA).reshape(-1,2)/SIZE
    field = np.einsum('ij,jk->ik', np.column_stack((kernel(xy),np.ones(len(xy)),xy)), weights)
    return cv.resize(field.reshape(64,64,2).astype(np.float32),(SIZE,SIZE),interpolation=cv.INTER_CUBIC)


def features(image):
    # Local contrast also matches shapes across dusk, daylight and indoor light.
    g = cv.cvtColor(image,cv.COLOR_BGR2GRAY).astype(np.float32)
    d = g - blur(g,12)
    return np.clip(128 + 42*d/np.sqrt(blur(d*d,12)+144),0,255).astype(np.uint8)


def motion(pair, a, b):
    """Refine the spline with symmetric, successively finer optical flow."""
    v = scaffold(pair)
    ga, gb = features(a), features(b)
    edge = np.clip(np.minimum(GRID,511-GRID)/42,0,1)
    for scale, radius, limit in [(2,9,28),(1,4,12),(0,1.8,5)]:
        left = sample(ga,GRID-.5*v)
        right = sample(gb,GRID+.5*v)
        dis = cv.DISOpticalFlow_create(cv.DISOPTICAL_FLOW_PRESET_MEDIUM)
        dis.setFinestScale(scale)
        dis.setCoarsestScale(scale+1)
        f = dis.calc(left,right,None)
        r = dis.calc(right,left,None)
        # Opposing estimates cancel unreliable matches in newly visible areas.
        confidence = 1 / (1 + np.sum((f+r)**2,axis=2)/(limit**2))
        delta = (f-r)*(.5*confidence[...,None])
        v += .83*blur(np.clip(delta,-limit,limit),radius)
        v = blur(v,1.25)*edge
    return blur(v,2.2)


def texture(image):
    gray = cv.cvtColor(image,cv.COLOR_BGR2GRAY).astype(np.float32)
    return np.log(6 + blur(np.abs(gray-blur(gray,2.2)),4))


def phase_map(pair, a, b, v):
    # Neighbouring regions pass fine detail to the next image at slightly
    # different moments. This suppresses doubled windows and flat dissolves.
    rng = np.random.default_rng(1000+pair)
    def field(n):
        return cv.resize(rng.standard_normal((n,n)).astype(np.float32),(SIZE,SIZE),interpolation=cv.INTER_CUBIC)
    contrast = sample(texture(b),GRID+.5*v)-sample(texture(a),GRID-.5*v)
    phase = .11*field(6)+.065*field(15)+.03*field(38)+.085*contrast
    return .29*np.tanh(phase/.26)


def trajectories(v, elapsed):
    """Integrate a stationary field by scaling and squaring.

    Even the long travel from cliff to cabinet consists of small invertible
    steps. Each composed map carries the texture as well as the contours.
    """
    d = np.float32(elapsed/16)*v
    for _ in range(4):
        d += sample(d,GRID+d)
    return GRID+d


def progress(t):
    """Slow down near each plate without stopping or rushing the middle."""
    ramp = .24
    edge = min(t,1-t)
    z = edge/ramp
    distance = ramp*(z**3-.5*z**4) if z < 1 else edge-ramp/2
    eased = distance/(1-ramp)
    return t*.10 + .90*(eased if t < .5 else 1-eased)


def transition(pair, a, b, indices=range(STEPS)):
    v = motion(pair,a,b)
    phase = phase_map(pair,a,b,v)
    for i in indices:
        if i == 0:
            yield a
            continue
        # Ease at the photographs. The last frame approaches, but never
        # duplicates, the next plate. The same rule closes the 23 -> 1 seam.
        t = progress(i/STEPS)
        left = sample(a,trajectories(v,-t),cv.INTER_CUBIC)
        right = sample(b,trajectories(v,1-t),cv.INTER_CUBIC)
        mid = trajectories(v,.5-t)
        u = np.clip(t + np.float32(np.sin(np.pi*t))*sample(phase,mid),0,1)
        u = u*u*(3-2*u)
        # Transfer edges over a shorter interval than colour and illumination.
        hard = np.clip((u-.5)*1.65+.5,0,1)
        hard = hard*hard*(3-2*hard)
        delta = right.astype(np.float32)-left
        result = left + delta*hard[...,None] + blur(delta,3.2)*(u-hard)[...,None]
        yield np.clip(result+.5,0,255).astype(np.uint8)


def read_images(root):
    frames = []
    for i in range(1,COUNT+1):
        path = root / f'ia_{10000+i}.jpeg'
        if path.is_symlink() or not path.is_file():
            raise ValueError(f'Missing or linked original: {path}')
        frame = cv.imread(str(path),cv.IMREAD_COLOR)
        if frame is None or frame.shape != (SIZE,SIZE,3):
            raise ValueError(f'Expected a {SIZE}px square: {path}')
        frames.append(frame)
    return frames


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument('originals',type=Path)
    cli.add_argument('output',type=Path)
    cli.add_argument('--ffmpeg',default='ffmpeg')
    cli.add_argument('--crf',type=int,default=20)
    args = cli.parse_args()
    cv.setNumThreads(3)
    if args.output.suffix.lower() != ".mp4":
        cli.error("Choose an .mp4 destination")
    images = read_images(args.originals)
    with TemporaryDirectory(dir=args.output.parent) as folder:
        tmp = Path(folder)/'film.mp4'
        command = [args.ffmpeg,'-loglevel','error','-f','rawvideo','-pix_fmt','bgr24',
                   '-s',f'{SIZE}x{SIZE}','-framerate',str(FPS),'-i','pipe:0','-an',
                   '-c:v','libx264','-preset','slow','-crf',str(args.crf),'-pix_fmt','yuv420p',
                   '-g',str(STEPS),'-keyint_min',str(STEPS),'-sc_threshold','0',
                   '-movflags','+faststart',str(tmp)]
        with subprocess.Popen(command,stdin=subprocess.PIPE) as encoder:
            for i,a in enumerate(images):
                b = images[(i+1)%COUNT]
                for frame in transition(i+1,a,b):
                    encoder.stdin.write(frame.tobytes())
                print(f'{i+1}/{COUNT}',flush=True)
        if encoder.returncode:
            raise SystemExit(encoder.returncode)
        tmp.replace(args.output)


if __name__ == '__main__':
    main()

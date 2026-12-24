# CT Projection Lab

[راهنمای فارسی](docs/fa.md) · [Download the offline lab](https://github.com/kamyarnaderi/ct-projection-lab/releases/latest/download/ct-projection-lab.html) · [Numerical tests](tests/model.test.js)

Why do streaks appear when you reconstruct a slice from too few views? Explore the question in English or Persian. Each view is calculated directly from a synthetic object. Select a row of the sinogram to see the corresponding ray direction and detector profile.

Download **ct-projection-lab.html** and open it in a browser. The single file includes the model, interface and styles. No installation, account, network access or image files are needed.

## Try angular sampling

Measure how increasing the view count affects error with the same object and filter.

| Component | Tested environment |
| --- | --- |
| Runtime | Modern browser with Canvas · CI on Node.js 22 |
| Integration | No Frappe dependency |

Run the [example](examples/check.js) from the repository root with Node.js 22. It uses only generated inputs.

```sh
node examples/check.js
```

[Contribution guide](CONTRIBUTING.md) · [Roadmap](#roadmap) · [Test runs](https://github.com/kamyarnaderi/ct-projection-lab/actions) · [Give feedback](https://github.com/kamyarnaderi/ct-projection-lab/issues/new?template=feedback.md)

## A five-minute experiment

1. Start at **60 views**. Move **Projection angle** or click a row in the sinogram. The gold lines show a subset of parallel rays. Each detector value is a line integral along a ray. Inspecting a row leaves the reconstruction unchanged because it uses all rows.
2. Select **6**, then **180**. Follow the streaks around the small disks and compare the root mean square error against the original object.
3. Switch to **Unfiltered mean**. Look at the edge of the outer ring. This comparison averages line integrals in different units, so the error readout is hidden.
4. Return to **Ram-Lak** and narrow the window. Which features disappear into white or black? The error stays constant because windowing changes only the display.

| Views | RMS error with Ram-Lak at 192 × 192 |
| ---: | ---: |
| 6 | 0.3945 |
| 60 | 0.0742 |
| 180 | 0.0547 |

These values describe this particular phantom, sampling grid and algorithm. The model uses relative intensity, ideal parallel beams and noiseless measurements. It has no patient data, DICOM support, dose model or clinical use.

## How it works

The [model](model.js) represents the object as a sum of axis-aligned ellipses. Pixel and detector centers have spacing `dx = 2/N` on the interval from −1 to 1. Row `k` uses detector normal angle `kπ/K` for K views, with the positive y axis pointing down on screen.

For an ellipse with radii a and b, center (x, y) and weight w, its projected half-width is `r = hypot(a cos θ, b sin θ)`. At detector position s, set `u = (s − x cos θ − y sin θ) / r`. The contribution is zero outside the silhouette and `2wab √(1 − u²) / r` inside. The reference raster is sampled separately and never used as reconstruction input.

Each filtered row is convolved with the discrete ramp kernel. The center coefficient is `1/(4 dx)`, odd offsets d have coefficient `−1/((πd)² dx)` and other offsets are zero. Samples beyond the detector are zero. Backprojection interpolates linearly along the detector and multiplies the sum by `π/K`. The final display maps the selected window to 0–255 and clips values outside it.

## Reproduce the handout

Use Node.js 22 with no additional packages. For development, serve this directory locally and open the root page.

```sh
node --test tests/*.test.js
node build.mjs > ct-projection-lab.html
python3 -m http.server 8000 --bind 127.0.0.1
```

The [builder](build.mjs) embeds the scripts and stylesheet with content hashes. Tests check circular symmetry, the area of a projection, reconstruction scale, sampling error and display limits. When proposing a new phantom, include an analytical check and use only generated shapes.

For further study, see chapter 3 of [Kak and Slaney, Principles of Computerized Tomographic Imaging](https://www.slaney.org/pct/pct-toc.html) and the [scikit-image Radon transform example](https://scikit-image.org/docs/stable/auto_examples/transform/plot_radon_transform.html).

[MIT license](LICENSE)

## Roadmap

- [ ] Add a second, fully synthetic object with its analytical area and a test.
- [ ] Provide an accessible numeric table of detector values for the selected angle.

These are proposed changes. Please discuss scope in an issue before starting a larger change.

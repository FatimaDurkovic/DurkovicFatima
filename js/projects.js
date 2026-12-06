/* ------------------------------------------------------------------
   PROJECT DATA — the one place to add new work.

   To add a project, copy any object in PROJECTS, give it a new `id`
   and `no`, and save. The homepage, archive and case-study pages all
   read from this list.

   status   : 'in-development' | 'prototype' | 'paused' | 'proposed' | 'completed'
   cats     : any of  science, software, art, animation, physical, experiment
              (the archive's "In Development" filter reads `status`)
   field    : one-line discipline shown in indexes (e.g. 'Analytical chemistry')
   color    : one accent per project (from the site palette)
   featured : true = appears in "Selected Work" on the homepage
   images   : files in assets/art/ (leave [] if none yet)
   case     : optional case-study content. Feature items carry their own
              status so nothing is ever presented as finished by accident:
                'built'    = implemented and working
                'planned'  = proposed, not built yet
              Change a feature from 'planned' to 'built' once it works.
------------------------------------------------------------------- */

window.PALETTE = {
  paper: '#F5F4ED', off: '#EFE0B5', ink: '#171717',
  peri: '#8FC5E1', olive: '#193DDC', orange: '#193DDC',
  lav: '#8FC5E1', leaf: '#193DDC', blue: '#193DDC'
};

window.STATUS_LABEL = {
  'in-development': 'In development',
  'prototype': 'Prototype',
  'paused': 'Paused',
  'proposed': 'Proposed',
  'completed': 'Complete'
};

window.CATS = {
  science:    'Science & Research',
  software:   'Software',
  art:        'Art & Illustration',
  animation:  'Animation',
  physical:   '3D & Physical Design',
  experiment: 'Experiments'
};

window.PROJECTS = [
  {
    id: 'cytoquant', field: 'Computational biology', no: '001', title: 'CytoQuant',
    sub: 'Quantitative microscopy analysis & benchmarking',
    cats: ['science', 'software'], status: 'completed', year: '2026',
    tools: ['Python', 'scikit-image', 'SciPy', 'Streamlit', 'pytest'], color: 'blue', accent2: 'leaf', featured: true,
    blurb: 'A program developed to learn image analysis: nucleus-segmentation pipelines benchmarked on 50 held-out fluorescence images (5,720 annotated nuclei). The tuned pipeline reached F1 0.915 against 0.763 for a threshold baseline.',
    images: [],
    case: {
      lede: 'CytoQuant is a program developed to learn quantitative microscopy by doing it properly. It segments, counts and measures cell nuclei in fluorescence images, then compares algorithms against hand-annotated ground truth under a protocol written before any algorithm was run. The aim was understanding and defensible numbers, not headline ones.',
      note: 'Research and educational software. Not clinically validated. Measured on BBBC039 (one cell line, one stain) and may not generalize. Every number on this page comes from a saved result file in the repository.',
      links: [
        ['Repository', 'https://github.com/FatimaDurkovic/CytoQuant'],
        ['Project site', 'https://fatimadurkovic.github.io/CytoQuant/'],
        ['Technical report', 'https://github.com/FatimaDurkovic/CytoQuant/blob/main/reports/technical_report.md']
      ],
      sections: [
        { h: 'The question', p: 'How much better is a tuned segmentation pipeline than a simple threshold, how sure can we be, and where does it break? Answering that needs a fixed protocol, honest splits and failures reported next to successes.' },
        { h: 'Method', steps: [
          ['Audit', 'Check the data, annotations and splits before modelling'],
          ['Segment', 'Four algorithms: Otsu baseline, watershed, tuned watershed, Cellpose (external reference)'],
          ['Tune', 'Parameters chosen on training data only'],
          ['Test once', 'Frozen configurations, one run on the held-out split'],
          ['Stress', 'Ablation, noise and contrast perturbations, timing']
        ]},
        { h: 'Held-out test results', table: {
          cap: 'BBBC039 test split · 50 images · 5,720 nuclei · each frozen configuration run once',
          head: ['Algorithm', 'Precision', 'Recall', 'F1 @ IoU 0.5', 'F1 @ 0.50–0.95', 'Dice'],
          rows: [
            ['A · Otsu + connected components', '0.785', '0.742', '0.763', '0.640', '0.948'],
            ['B · watershed, fixed defaults', '0.960', '0.840', '0.896', '0.756', '0.948'],
            ['C · watershed, tuned on training', '0.965', '0.870', '0.915', '0.720', '0.927'],
            ['D · Cellpose (external, may overlap training data)', '', '', '0.945', '', '']
          ],
          foot: 'C against A: F1 +15.3 points (paired 95% CI +13.3 to +17.1) and 41% fewer merged nuclei. Counting error was not reduced (MAE 10.7 → 11.3 nuclei per image), a negative result reported as is.'
        }},
        { h: 'What the experiments showed', list: [
          'Watershed separation and the noise floor are the components that matter: removing them costs 14.0 and 12.0 F1 points in the ablation.',
          'Detection and delineation trade off. The tuned pipeline finds more nuclei but inflates area by about 12%, while the fixed-parameter watershed gives the most accurate shapes.',
          'The tuned pipeline collapses under added noise or lowered contrast (F1 0.31 against 0.88 for the simpler one at moderate noise). The cause is its noise-floor estimate on unsmoothed images.',
          'Cellpose scores higher, but its published training data included BBBC039, so it cannot be a clean comparison.'
        ]},
        { h: 'Figures', figs: [
          { src: 'cq-test-examples', alt: 'Three test images shown twice: ground-truth outlines on the left and the pipeline output on the right, with correct, false-positive and missed nuclei in different colours.', cap: 'Test images, ground truth left and pipeline right. Top row is the worst image: clustered small fragments that every classical method merges.' },
          { src: 'cq-metrics', alt: 'Bar chart of precision, recall, F1 and Dice for algorithms A to D on the held-out test split with 95% confidence intervals.', cap: 'Test metrics with image-level bootstrap 95% CIs. D is the external Cellpose reference.' },
          { src: 'cq-ablation', alt: 'Horizontal bar chart showing the change in F1 when each component of algorithm C is removed.', cap: 'Ablation on validation images: watershed separation and the noise floor carry the result.' },
          { src: 'cq-robustness', alt: 'Five small line charts of F1 against perturbation severity for blur, brightness, Gaussian noise, contrast and illumination.', cap: 'Robustness to synthetic perturbations. The tuned pipeline (C) fails under noise and low contrast.' }
        ]},
        { h: 'What it taught', p: 'The project was a way to learn the method end to end: auditing data before modelling, keeping a test split untouched, reading confidence intervals, and reporting a result that went the wrong way (counting error did not improve).' },
        { h: 'Limitations', p: 'Official splits share plates, so the test measures new wells of the same screen, not new experiments. The data are 12-bit, one cell line and one stain, with measurements in pixels. 1,055 very small ground-truth objects are handled with a sensitivity analysis registered in advance. The methods are established ones; the contribution is the benchmark design, the protocol and the analysis.' }
      ]
    }
  },
  {
    id: 'chromatolab', field: 'Analytical chemistry', no: '002', title: 'ChromatoLab',
    sub: 'Benchmarking automated HPLC peak integration',
    cats: ['science', 'software'], status: 'completed', year: '2026',
    tools: ['Python', 'NumPy', 'SciPy', 'pandas', 'Streamlit', 'pytest'], color: 'orange', accent2: 'olive', featured: true,
    blurb: 'A program developed to learn HPLC data analysis: how noise, drift and overlapping peaks break automated integration, measured on simulated chromatograms. Best pipeline: F1 0.982 and 0.18% median area error on 300 held-out runs.',
    images: [],
    case: {
      lede: 'ChromatoLab is a program developed to learn computational chromatography. It asks how noise, baseline drift and peak overlap break automated peak integration. A simulator stores the true peak areas separately from the signal, so every pipeline can be scored against a known answer.',
      note: 'All results are from SIMULATED chromatograms. No instrument data were analysed and no laboratory work was done. Nothing here is a validated analytical method. The algorithms are established; the contribution is the experimental design and the comparison.',
      links: [
        ['Repository', 'https://github.com/FatimaDurkovic/ChromatoLab'],
        ['Project site', 'https://fatimadurkovic.github.io/ChromatoLab/'],
        ['Technical report', 'https://github.com/FatimaDurkovic/ChromatoLab/blob/main/reports/technical_report.md']
      ],
      sections: [
        { h: 'The question', p: 'Peak area is what gets turned into concentration. If the baseline is wrong or two peaks overlap, the area is wrong and the concentration follows. Where exactly does each method fail, and by how much?' },
        { h: 'Workflow', steps: [
          ['Simulate', '1,100 chromatograms with stored true areas'],
          ['Baseline', 'arPLS drift correction'],
          ['Detect', 'Noise-scaled prominence'],
          ['Fit', 'Multi-peak EMG fitting for overlaps'],
          ['Benchmark', 'Frozen configs, one held-out test run']
        ]},
        { h: 'Held-out test results', table: {
          cap: 'Test run P5-test-20261129-151403 · 600 simulated chromatograms · evaluated once · 95% cluster-bootstrap CIs',
          head: ['Pipeline', 'Standard: F1', 'Standard: median area error', 'Challenging: precision / recall', 'Challenging: median area error'],
          rows: [
            ['A · fixed threshold, linear baseline', '0.780', '5.38%', '0.376 / 0.608', '29.23%'],
            ['B · arPLS + noise-scaled prominence', '0.976', '0.42%', '0.290 / 0.975', '3.79%'],
            ['C · B + EMG multi-peak fitting', '0.982', '0.18%', '0.289 / 0.973', '2.19%'],
            ['D · hplc-py 0.2.8 (external)', '0.761', '1.19%', '0.637 / 0.621', '6.49%']
          ],
          foot: 'C cut median area error by 96.7% against A on the standard set. For overlapping pairs (Rs < 0.8), fitting gave 0.60% error against 9.85% for perpendicular drop.'
        }},
        { h: 'What went wrong, on the record', list: [
          'Strongly correlated detector noise produced small false peaks on the held-out family, and precision for B and C fell to 0.289. It is reported, not re-tuned on test data.',
          'A calibration with R² of at least 0.9994 still carried QC biases of up to +17.5% when an interferent co-eluted at Rs 0.7. A near-perfect R² does not rule out a bad quantity.',
          'Fitted overlapping clusters can still be flagged poor_fit where the residual shows the model missing the peak shape.'
        ]},
        { h: 'Figures', figs: [
          { src: 'cl-examples', alt: 'Two simulated chromatograms with shaded peaks and a true-baseline dashed line, one standard and one held-out challenging with a curved baseline and tailing peaks.', cap: 'Simulated chromatograms. The held-out family has stronger curvature and tailing than anything used for tuning.' },
          { src: 'cl-test', alt: 'Three bar charts comparing four pipelines on precision, recall and median area error for the standard and held-out challenging sets.', cap: 'Held-out test, evaluated once. Fitting wins on area error; precision collapses on the challenging family.' },
          { src: 'cl-fit', alt: 'A chromatogram segment where overlapping peaks are fitted with curves, with a residual plot underneath.', cap: 'Multi-peak fit with residual diagnostics. Poorly fitted clusters are flagged instead of hidden.' },
          { src: 'cl-robust', alt: 'Two rows of six line charts showing F1 and median area error as noise, baseline curvature, hump size, overlap and signal strength change.', cap: 'Robustness sweeps, one factor varied at a time, paired seeds.' },
          { src: 'cl-qc', alt: 'Dot plots of concentration error for quality-control samples at three concentrations with and without a co-eluting interferent.', cap: 'End-to-end quantification. Error stays inside ±5% until an interferent co-elutes closely.' }
        ]},
        { h: 'What it taught', p: 'The project was a way to learn how chromatography data analysis works, from baseline correction to peak fitting to calibration, and how to design an experiment before looking at results. The failure on correlated noise is the most instructive part.' },
        { h: 'Integrity rules', p: 'Test data were used once, after configurations were frozen and hashed. Every run, including failed and discarded ones, is logged. Every number in the report is traced to a results file by a test that fails if one is not. The datasets are regenerated from seeds, not stored.' },
        { h: 'Limitations', p: 'Simulated data only, one-factor-at-a-time sweeps, and calibration studied for a single analyte with a single interferent. A next step is real chromatograms with reference values, reported in a separate table.' }
      ]
    }
  },
  {
    id: 'pathoscape', field: 'Art-science sculpture', no: '003', title: 'PathoScape: Beneath the Skin',
    sub: 'Art-science sculpture on melanoma progression',
    cats: ['physical', 'science', 'art'], status: 'proposed', year: '2026',
    tools: ['Blender', '3D printing', 'Programming'], color: 'lav', featured: true,
    blurb: 'A proposed interactive translucent arm sculpture showing how melanoma progresses, developed for a UConn IDEA Grant (Summer 2027).',
    images: []
  },
  {
    id: 'neuroimmune', field: 'Computational biology', no: '004', title: 'NEUROIMMUNE',
    sub: 'Independent computational research',
    cats: ['science', 'software'], status: 'in-development', year: '2026',
    tools: [], color: 'leaf', featured: false,
    blurb: 'An independent undergraduate project on infection, immune response and neurological complications. It starts with Lyme disease and asks whether a blood gene-expression signature after treatment reproduces across two public cohorts.',
    images: []
  },
  {
    id: 'pathophantom', field: 'Digital pathology software', no: '005', title: 'PathoPhantom Studio',
    sub: 'Digital gross pathology benchmarking',
    cats: ['software', 'physical', 'science'], status: 'paused', year: '2026',
    tools: ['Python', 'React', 'Three.js'], color: 'peri', featured: false,
    blurb: 'A software prototype for comparing 3D reconstructions of synthetic reference specimens. Currently paused.',
    images: []
  },
  {
    id: 'title-ix', field: 'Graphic design', no: '006', title: 'Title IX Awareness Campaign',
    sub: 'Poster, social series and student guide for UConn USG',
    cats: ['art'], status: 'completed', year: '',
    tools: ['Figma', 'Canva'], color: 'blue', featured: true,
    blurb: 'A poster, a four-card social series and a six-slide guide on student rights and support, designed for UConn USG as mockups.',
    images: ['mockup-1','mockup-2','mockup-3','mockup-4','mockup-5','mockup-6','mockup-7','mockup-8','mockup-9','mockup-10','mockup-11'],
    alts: [
      'Poster reading Community Helps Us All, with a stadium photograph and the UConn husky mark',
      'Slide titled What is Title IX, listing five areas of protection',
      'Card titled Support starts here, with a confidential support phone number',
      'Navy card titled Your options. Your next step.',
      'Cream card titled Be someone’s support, with five listening steps',
      'Lavender cover slide reading Your rights. Your resources.',
      'Slide titled What does Title IX protect',
      'Navy card titled Support does not require a report',
      'Lavender card titled Know the difference between confidential and private reporting',
      'Cream card titled Show up for a friend, with three steps',
      'Navy closing card titled Save this. Share support.'
    ]
  },
  {
    id: 'collage', field: 'Collage', no: '007', title: 'Collage',
    sub: 'Relic, Plains (stained), Panel',
    cats: ['art'], status: 'completed', year: '',
    tools: ['Collage', 'Layered print'], color: 'blue', featured: true,
    blurb: 'Collages built from scans, stained slides and circuit boards: a haloed figure in circuitry, a plains landscape made of tissue slides, and a translucent panel carrying a brain scan, a map and a chart.',
    images: ['collage-relic','collage-plains','collage-panel'],
    alts: [
      'Relic: blue circuit board with gold traces forming a haloed figure, beside a flat blue block on cream paper',
      'Plains, stained: a flat plains landscape built from overlapping stained tissue slides, with a magenta cell as the sun',
      'Panel: a tall translucent panel in pink and blue carrying a brain scan, a map and a chart'
    ],
    special: 'collage'
  },
  {
    id: 'blocking', field: 'Illustration', no: '008', title: 'Blocking',
    sub: 'Flat planes of colour first',
    cats: ['art'], status: 'completed', year: '',
    tools: ['Photoshop'], color: 'orange', featured: true,
    blurb: 'Large, flat planes of colour set the composition before any detail goes in. Hard edges and halftone texture give these three pieces a bold, graphic mood.',
    images: ['blocking-1','blocking-2','blocking-3'],
    alts: [
      'Painted bass leaping across a yellow oval with red lettering, in saturated blues and greens',
      'Painted roadside scene: a utility pole, a yellow warning sign, a small car and a long diagonal sidewalk',
      'Painted still life of orange pumpkins on a pale shelf against a green gradient'
    ]
  },
  {
    id: 'coloring', field: 'Illustration', no: '009', title: 'Coloring',
    sub: 'Where flat shapes gain depth',
    cats: ['art'], status: 'completed', year: '',
    tools: ['Digital painting', 'Collage'], color: 'lav', featured: true,
    blurb: 'Layered tones and textures build up light and mood. Each shape is refined and recoloured until the piece reads as one image.',
    images: ['coloring-1','coloring-2','coloring-3'],
    alts: [
      'Anatomical collage of a head in profile with brain, skull and a snake pattern, in blocks of red and teal',
      'Tall poster of a purple fish on a hook beside the letters F, I, S, H stacked in orange-red',
      'Horses in magenta, blue and yellow over a violet scribbled background'
    ]
  },
  {
    id: 'character', field: 'Character design', no: '010', title: 'Character Work',
    sub: 'Silhouette, face and personality',
    cats: ['art', 'animation'], status: 'completed', year: '',
    tools: ['Linework', 'Colouring', 'Typography'], color: 'olive', featured: true,
    blurb: 'Model sheets, expression studies and bold colour choices, exploring how a figure keeps a readable silhouette and a consistent face across poses.',
    images: ['character-1','character-2','character-3','character-4'],
    alts: [
      'Character sheet of a girl with an orange ponytail and brown shirt, with expression studies and the letters PSY',
      'Face perspective study showing four views of a dark-haired figure on a yellow background',
      'Portrait of a figure in an orange hood with a white outline against dark red',
      'Dim bedroom scene with a blue-haired girl sitting on a bed'
    ]
  },
  {
    id: 'colourlab', field: 'Interactive experiment', no: '011', title: 'Perception of Work',
    sub: 'Colour-shift experiment',
    cats: ['experiment', 'art'], status: 'completed', year: '',
    tools: ['HTML', 'CSS', 'JavaScript'], color: 'orange', featured: false,
    blurb: 'Shift hue, saturation and brightness on the same drawings.',
    images: ['coloring-3','coloring-1','character-1','blocking-2'],
    alts: [
      'Horses in magenta, blue and yellow over a violet scribbled background, used in the colour experiment',
      'Anatomical collage used in the colour experiment',
      'Character sheet used in the colour experiment',
      'Roadside painting used in the colour experiment'
    ],
    special: 'colourlab'
  },
  {
    id: 'xeci', field: 'Animation', no: '012', title: 'Xeci',
    sub: 'Mockup mascot work',
    cats: ['art', 'animation'], status: 'completed', year: '2026',
    tools: [], color: 'lav', accent2: 'blue', featured: true, special: 'xeci',
    blurb: 'Mockup mascot work.',
    images: []
  },
];

/* Things shown in the "Currently exploring" panel on the home page. */
window.EXPLORING = {
  updated: '2026-11-30',
  now:      ['CytoQuant: computational microscopy', 'ChromatoLab: HPLC data analysis', 'NEUROIMMUNE: Lyme disease gene-expression reproducibility'],
  learning: ['Computational biology', 'Image analysis', 'Research methods'],
  seeking:  ['Hands-on lab research', 'A Summer 2027 research program', 'A research poster from NEUROIMMUNE'],
  building: ['PathoScape: Beneath the Skin (IDEA Grant, Summer 2027)', 'This website']
};

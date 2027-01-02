export interface ReadingPick {
  title: string;
  authors?: string;
  anchor?: string;
  openUrl?: string;
  url: string;
  date: string;
  category: string;
  publisher: string;
  topic: "physics" | "ml";
  format: string;
  featured?: boolean;
  accessNote?: string;
  art: "light" | "probability" | "atoms" | "clock" | "network" | "geometry";
  summary: string;
  why: string;
}

// An explicitly dated editorial selection, not an automatically refreshed feed.
export const readingEdition = "January 2027";
export const readingPicks: ReadingPick[] = [
  {
    title: "Agent-driven discovery of a competitive weak lensing inference pipeline",
    authors: "Thomas Borrett, Licong Xu, Andy Nilipour, Boris Bolliet, Sebastien Pierre, Erwan Allys, Celia Lecat, Biwei Dai, Po-Wen Chang and Wahid Bhimji",
    anchor: "weak-lensing-generalization",
    url: "https://www.nature.com/articles/s44488-026-00040-w",
    openUrl: "https://www.nature.com/articles/s44488-026-00040-w.pdf",
    date: "2026-12-15",
    category: "AI for science",
    publisher: "Communications AI & Computing",
    topic: "ml",
    format: "Research paper",
    art: "probability",
    featured: true,
    summary:
      "With human guidance, AI agents built a model that ranked first on new simulated weak lensing maps drawn from the 101 cosmologies used in training. On 10 unseen cosmologies, its estimates suffered where the training examples were sparse.",
    why: "Look at Figure 2a before reading the scores in 2b. Can you predict which cosmology will give the model the most trouble just by looking at the gaps in the training grid?",
  },
  {
    title: "Long-lived photonic quantum memory at a magic magnetic field",
    authors: "You-Cai Lv, Yu-Jia Zhu, Zong-Quan Zhou, Chuan-Feng Li and Guang-Can Guo",
    anchor: "photonic-memory-lifetime",
    url: "https://www.nature.com/articles/s41467-026-80188-2",
    openUrl: "https://www.nature.com/articles/s41467-026-80188-2.pdf",
    date: "2026-12-21",
    category: "Quantum memory",
    publisher: "Nature Communications",
    topic: "physics",
    format: "Article in press",
    art: "light",
    featured: true,
    summary:
      "The team stored time-bin qubits encoded in weak light pulses in a europium-doped crystal. After 5.6 seconds, they measured 88.0% fidelity, above the 82.1% classical bound for the same input intensity and 8.2% storage efficiency.",
    why: "Compare Figures 2d and 4d. The efficiency curve gives a lifetime of 27.6 seconds. What would you need to measure to show that the memory still beats a classical one at that delay?",
  },
  {
    title: "Critical dynamics governs deep learning, enhancing performance, enabling continual learning and mitigating model collapse",
    authors: "Simon Vock and Christian Meisel",
    anchor: "criticality-and-plasticity",
    url: "https://www.nature.com/articles/s41467-026-79645-9",
    openUrl: "https://www.nature.com/articles/s41467-026-79645-9.pdf",
    date: "2026-12-18",
    category: "Continual learning",
    publisher: "Nature Communications",
    topic: "ml",
    format: "Research paper",
    art: "network",
    featured: true,
    summary:
      "A convolutional network trained on 2,000 successive pairs of ImageNet classes learned new tasks more reliably when a moderate penalty nudged its dynamics toward criticality. Accuracy on the previous task stayed at chance.",
    why: "Compare Figure 5c with Supplementary Figure 7. How would you tell whether a network is losing its ability to learn or forgetting what it learned?",
  },
  {
    title: "Laser intracavity absorption magnetometry for optical quantum sensing",
    authors: "J. M. Wollenberg, F. Perona, A. Palaci, H. Wenzel, H. Christopher, A. Knigge, W. Knolle, J. M. Bopp and T. Schröder",
    anchor: "diamond-magnetometry",
    url: "https://www.nature.com/articles/s41467-026-80051-4",
    openUrl: "https://www.nature.com/articles/s41467-026-80051-4.pdf",
    date: "2026-12-17",
    category: "Quantum sensing",
    publisher: "Nature Communications",
    topic: "physics",
    format: "Research paper",
    art: "light",
    featured: true,
    summary:
      "The team placed a diamond with nitrogen-vacancy centers inside a laser cavity. At the lasing threshold, magnetic sensitivity improved by a factor of 180 compared with a single pass through the diamond.",
    why: "Compare Figures 2d and 3c. Why does spin contrast peak at threshold while the sensor detects the weakest fields at 1.18 times the threshold current?",
  },
  {
    title: "Fault-tolerant single-shot quantum error correction under general local circuit noise",
    authors: "Yuanchen Zhao, Zhengyi Han and Zi-Wen Liu",
    anchor: "single-shot-circuit-noise",
    url: "https://arxiv.org/abs/2612.22323",
    openUrl: "https://arxiv.org/pdf/2612.22323",
    date: "2026-12-14",
    category: "Quantum error correction",
    publisher: "arXiv",
    topic: "physics",
    format: "Preprint",
    art: "geometry",
    featured: true,
    summary:
      "Can one round of noisy measurements per cycle protect encoded information? The authors prove a threshold for quantum LDPC codes with linear confinement.",
    why: "Trace a fault through the measurement circuit. A single fault can affect both the data and the syndrome used to correct it.",
  },
  {
    title: "Learning to Backpropagate via Coupled Direct Feedback Dynamics",
    authors: "Davide Casnici, Martin Lefebvre, Marco Apolinario, Justin Dauwels and Charlotte Frenkel",
    anchor: "feedback-dynamics",
    url: "https://arxiv.org/abs/2612.16729",
    openUrl: "https://arxiv.org/pdf/2612.16729",
    date: "2026-12-10",
    category: "Learning dynamics",
    publisher: "arXiv",
    topic: "ml",
    format: "Preprint",
    art: "network",
    featured: true,
    summary:
      "When feedback weights adapt much faster than forward weights, local learning rules can recover backpropagation gradients in a linear network.",
    why: "Figure 2 compares gradient directions layer by layer. Look for where the linear and nonlinear networks begin to differ.",
  },
  {
    title: "Quantum automated learning",
    authors: "Qi Ye, Shuangyue Geng, Zizhao Han, Weikang Li, L.-M. Duan and Dong-Ling Deng",
    anchor: "quantum-automated-learning",
    url: "https://www.nature.com/articles/s41467-026-79780-3",
    openUrl: "https://www.nature.com/articles/s41467-026-79780-3_reference.pdf",
    date: "2026-12-03",
    category: "Quantum learning",
    publisher: "Nature Communications",
    topic: "physics",
    format: "Article in press",
    art: "light",
    featured: true,
    summary:
      "The authors turn training into quantum state preparation. Their updates approximate imaginary-time evolution under a Hamiltonian that encodes the data.",
    why: "Read the convergence argument alongside the state preparation protocol. Which assumptions control how fast the state approaches its target?",
  },
  {
    title: "A Quantum Duality for Grokking Transformers",
    authors: "Yu-An Chen, Henry Liao and Jerry Yao-Chieh Hu",
    anchor: "transformer-grokking",
    url: "https://arxiv.org/abs/2611.37934",
    openUrl: "https://arxiv.org/pdf/2611.37934",
    date: "2026-11-27",
    category: "Transformer dynamics",
    publisher: "arXiv",
    topic: "ml",
    format: "Preprint",
    art: "probability",
    featured: true,
    summary:
      "On modular arithmetic tasks, the authors find that correlations between attention keys shift just before a transformer starts to generalize.",
    why: "In Figures 7 and 8, compare the timing of changes in key-key and query-key correlations with the jump in test accuracy.",
  },
  {
    title: "Hardware-tailored logical Clifford circuits for stabilizer codes",
    authors: "Eric J. Kuehnke, Kyano Levi, Joschka Roffe, Jens Eisert and Daniel Miller",
    anchor: "logical-clifford-circuits",
    url: "https://www.nature.com/articles/s41534-026-01404-x",
    openUrl: "https://arxiv.org/pdf/2505.20261",
    date: "2026-11-12",
    category: "Quantum circuits",
    publisher: "npj Quantum Information",
    topic: "physics",
    format: "Research paper",
    art: "atoms",
    featured: true,
    summary:
      "Different physical circuits can act identically on encoded qubits. The authors exploit that freedom to design logical Clifford circuits for specific hardware.",
    why: "Start with the logical Hadamard gate on the eight-qubit code. Which parts of the physical operation can change without affecting the logical qubits?",
  },
  {
    title: "Solvable dynamics model of in-context learning",
    authors: "Ruoran Bai and Haiping Huang",
    anchor: "in-context-learning",
    url: "https://arxiv.org/abs/2611.00921",
    openUrl: "https://arxiv.org/pdf/2611.00921",
    date: "2026-10-31",
    category: "In-context learning",
    publisher: "arXiv",
    topic: "ml",
    format: "Preprint",
    art: "clock",
    featured: true,
    summary:
      "Bai and Huang solve the training dynamics of a single linear attention head and track when it memorizes examples or generalizes to new tasks.",
    why: "Compare training and test error as the diversity of tasks changes. A falling training curve can hide very different outcomes on new data.",
  },
  {
    title: "A mathematical theory of semantic development in deep neural networks",
    authors: "Andrew M. Saxe, James L. McClelland and Surya Ganguli",
    anchor: "learning-dynamics",
    url: "https://doi.org/10.1073/pnas.1820226116",
    openUrl: "https://ganguli-gang.stanford.edu/pdf/19.SMGDev.pdf",
    date: "2019-05-17",
    category: "Learning dynamics",
    publisher: "PNAS",
    topic: "ml",
    format: "Research paper",
    art: "network",
    featured: true,
    summary:
      "The authors show how a deep linear network can learn broad categories before finer distinctions emerge.",
    why: "Follow one singular mode through training to see how learning can proceed in stages even when every layer is linear.",
  },
  {
    title: "Predicting many properties of a quantum system from very few measurements",
    authors: "Hsin-Yuan Huang, Richard Kueng and John Preskill",
    anchor: "classical-shadows",
    url: "https://doi.org/10.1038/s41567-020-0932-7",
    openUrl: "https://www.preskill.caltech.edu/pubs/preskill-2020-predicting.pdf",
    date: "2020-06-22",
    category: "Quantum information",
    publisher: "Nature Physics",
    topic: "physics",
    format: "Research paper",
    art: "probability",
    featured: true,
    summary:
      "The authors introduce classical shadows, a way to reuse randomized measurements to estimate many properties of a quantum state.",
    why: "Compare two observables on the same system. The choice of what to predict can change how many measurements you need.",
  },
  {
    title: "Gravity Seems Holographic. What Does That Mean for Reality?",
    url: "https://www.quantamagazine.org/gravity-seems-holographic-what-does-that-mean-for-reality-20260925/",
    date: "2026-09-25",
    category: "Quantum gravity & spacetime",
    publisher: "Quanta Magazine",
    topic: "physics",
    format: "Essay",
    art: "geometry",
    featured: true,
    summary:
      "An introduction to holography, black-hole entropy, and the question of how far AdS/CFT applies to our universe.",
    why: "Follow the distinction between a precise theoretical correspondence and claims about the world we live in.",
  },
  {
    title: "Attempts to Keep Humans in the AI Loop May Actually Push Them Out",
    url: "https://spectrum.ieee.org/agentic-ai-humans-in-loop",
    date: "2026-10-05",
    category: "AI systems & human oversight",
    publisher: "IEEE Spectrum",
    topic: "ml",
    format: "Analysis",
    art: "network",
    featured: true,
    summary:
      "An examination of why asking people to approve an AI system’s actions does not automatically create effective human oversight.",
    why: "Useful when thinking about how to design applications that people can actually supervise.",
  },
  {
    title: "He Wants AI Benchmarking To Be a Science, Not a Dark Art",
    url: "https://www.quantamagazine.org/he-wants-ai-benchmarking-to-be-a-science-not-a-dark-art-20261016/",
    date: "2026-10-16",
    category: "Machine learning & evaluation",
    publisher: "Quanta Magazine",
    topic: "ml",
    format: "Interview",
    art: "probability",
    summary:
      "Moritz Hardt discusses what benchmark scores tell us, where comparisons go wrong, and how evaluation might improve.",
    why: "A reminder to ask what a score measures before treating a leaderboard as a scientific conclusion.",
  },
  {
    title: "Is ‘Attention’ the Essence of Intelligence?",
    url: "https://www.quantamagazine.org/is-attention-the-essence-of-intelligence-20261012/",
    date: "2026-10-12",
    category: "Neural networks & attention",
    publisher: "Quanta Magazine",
    topic: "ml",
    format: "Essay",
    art: "network",
    summary:
      "An accessible account of attention, from early machine translation to transformer models, and the importance of context.",
    why: "Connect the vectors and matrix operations from linear algebra to a central mechanism in modern AI.",
  },
  {
    title:
      "Retrofitted LLM can count the letter ‘i’s in ‘artificial intelligence’",
    url: "https://www.nature.com/articles/d41586-026-03059-2",
    date: "2026-10-07",
    category: "Language models & representation",
    publisher: "Nature",
    topic: "ml",
    format: "News & Views",
    art: "network",
    summary:
      "An overview of byteification, a way to retrofit language models for tasks involving individual letters.",
    why: "A neat example of how representation choices shape what a model finds easy or difficult.",
    accessNote: "Publisher access may require a subscription.",
  },
  {
    title: "To turn invisible, we need to tweak the path light travels",
    url: "https://www.sciencenews.org/article/invisibility-tweak-path-light-cloak",
    date: "2026-10-13",
    category: "Optics & everyday physics",
    publisher: "Science News",
    topic: "physics",
    format: "Explainer",
    art: "light",
    summary:
      "From transparent animals to proposed cloaking devices, a tour of how light makes objects visible.",
    why: "A lighter read that connects reflection, refraction, materials, and the limits of fictional invisibility.",
  },
  {
    title: "Imaging with Zero Photons",
    publisher: "APS Physics",
    topic: "physics",
    format: "Synopsis",
    url: "https://physics.aps.org/articles/v19/s127",
    date: "2026-10-15",
    category: "Light & measurement",
    art: "light",
    summary:
      "A counterintuitive imaging protocol built around correlations and the choice of which detection events to keep.",
    why: "Read past the headline and ask what the experiment actually measures.",
  },
  {
    title: "Quantum Probability Requires Probability",
    publisher: "APS Physics",
    topic: "physics",
    format: "Viewpoint",
    url: "https://physics.aps.org/articles/v19/133",
    date: "2026-10-13",
    category: "Quantum foundations",
    art: "probability",
    summary:
      "A discussion of the assumptions behind attempts to derive the Born rule, particularly the role of probability additivity.",
    why: "A useful exercise in separating a derivation from its starting assumptions.",
  },
  {
    title: "How To Arrange Hundreds of Atoms Between Two Mirrors",
    publisher: "APS Physics",
    topic: "physics",
    format: "Synopsis",
    url: "https://physics.aps.org/articles/v19/s126",
    date: "2026-10-08",
    category: "Quantum technology",
    art: "atoms",
    summary:
      "A cavity microscope addresses an array of more than 600 atoms, with possible applications to future quantum systems.",
    why: "Connect the experimental geometry to the challenge of scaling quantum hardware.",
  },
  {
    title: "First Nuclear Clocks Kick Off a Precision Race",
    publisher: "APS Physics",
    topic: "physics",
    format: "Research news",
    url: "https://physics.aps.org/articles/v19/139",
    date: "2026-10-07",
    category: "Precision physics",
    art: "clock",
    summary:
      "Two operating nuclear clocks mark a step toward new precision measurements, while still trailing the best atomic clocks in stability.",
    why: "See how a new measurement tool can open questions in fundamental physics.",
  },
];

export const studentReading = [
  {
    author: "Gilbert Strang · MIT OpenCourseWare",
    title: "18.06 Linear Algebra",
    url: "https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/",
    format: "Free course",
    level: "Start here",
    description:
      "A second explanation of the core ideas, with lectures and exercises. Use it alongside your TAU notes, then solve problems yourself.",
  },
  {
    author: "3Blue1Brown",
    title: "Essence of Linear Algebra",
    url: "https://www.3blue1brown.com/topics/linear-algebra",
    format: "Visual lessons",
    level: "Build intuition",
    description:
      "Geometric pictures for vectors, transformations, and eigenvectors. Pair the intuition with the definitions and proofs used in class.",
  },
  {
    author: "Gilbert Strang · Wellesley-Cambridge Press",
    title: "Introduction to Linear Algebra",
    url: "https://www.wellesleycambridge.com/",
    format: "Textbook",
    level: "Engineering companion",
    description:
      "An applied perspective on matrices and linear systems. An optional companion, rather than an additional course requirement.",
  },
  {
    author: "Sheldon Axler",
    title: "Linear Algebra Done Right",
    url: "https://linear.axler.net/",
    format: "Free open access book",
    level: "Further study",
    description:
      "A proof-oriented text intended for a second course. Recommended as enrichment once you are comfortable with the introductory material.",
  },
];

export const formatReadingDate = (date: string) =>
  new Date(`${date}T12:00:00Z`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });

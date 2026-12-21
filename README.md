# Edric Bijoy Paul — Portfolio

Personal portfolio website for **Edric Bijoy Paul**, AI/ML Engineer based in Bengaluru, India, focused on LLM inference, model optimization, and Qualcomm NPU certification.

## Highlights

- **Current Role:** Engineer (Consultant) at **Qualcomm (via TCS)** — cut manual model certification time by **66%** (3 weeks to 1 week) via end-to-end certification automation pipelines and 10+ Axiom test use cases; certify **70+** open-source and proprietary Microsoft AI models per release on Qualcomm Execution Provider (EP) builds.
- **Previous Role:** System Engineer at **Tata Consultancy Services (TCS)** — increased LLM inference throughput by **40%** (tensor parallelism, AWQ/GGUF quantization, Ray + vLLM), cut Llama 3 70B VRAM consumption by **60%** (PagedAttention + CPU offloading), and reduced multi-node GPU latency by **25%**.
- **Projects:**
  - **Visual Scripter** (`Python`, `Django`, `PyTorch`, `LangChain`) — Automated YouTube video summarization using Transformers, sentence embeddings, and LangChain semantic captioning/transcript chunking.
  - **Signify-ASL** (`Python`, `PyTorch`, `Flask`, `YOLOv5`) — Fine-tuned YOLOv5x6 for American Sign Language detection on ~10,000 manually labeled images.
- **Technical Stack:**
  - *LLM Inference & Serving:* vLLM, TensorRT, Ray, DeepSpeed, PagedAttention, CPU Offloading, Distributed Inference
  - *Model Optimization:* AWQ, GGUF, FP8, bitsandbytes, Tensor Parallelism, Model Quantization, Benchmarking
  - *ML & AI Frameworks:* Python, PyTorch, Hugging Face Transformers, LangChain, LlamaIndex, YOLOv5
  - *Hardware, Edge AI & Systems:* Qualcomm Execution Provider (EP), NPU Deployment, WinML, CUDA, Docker, SLURM, Git, Axiom, Neo4j, FAISS, Chroma

## Structure

```text
.
├── .github/workflows/deploy.yml  # GitHub Actions workflow for GitHub Pages
├── dist/
│   ├── index.html                # Main portfolio page
│   ├── styles.css                # Styling and responsive layout
│   ├── main.js                   # Interactive bookshelf & Bengaluru cafés log
│   ├── .nojekyll                 # Disables Jekyll processing on GitHub Pages
│   └── assets/
│       ├── edric-bijoy-paul-resume.pdf
│       ├── edric-icon.png
│       ├── books/
│       └── fonts/
└── README.md
```

## Local Preview

Serve the `dist/` directory with any static file server:

```bash
python3 -m http.server 8000 --directory dist
```

Then open `http://localhost:8000`.

## Deployment (GitHub Pages)

This repository includes a GitHub Actions workflow (`.github/workflows/deploy.yml`) that publishes `./dist` automatically on every push to `main`.

1. Push this repository to GitHub (e.g., `edricccx/edricccx.github.io` for a root site or `edricccx/edric-portfolio` for a project site).
2. In the repository's **Settings → Pages**, set **Source** to **GitHub Actions**.
3. Push to `main` (or trigger the **Deploy portfolio to GitHub Pages** workflow manually under the **Actions** tab).

## Contact

- **Email:** edricbpaul@gmail.com
- **GitHub:** [github.com/edricccx](https://github.com/edricccx)
- **LinkedIn:** [linkedin.com/in/edricbijoypaul](https://linkedin.com/in/edricbijoypaul)

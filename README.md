<div align="center">

<img src="./dist/assets/edric-icon.png" alt="Edric Bijoy Paul" width="64" height="64" />

# Edric Bijoy Paul

**AI / ML Engineer** · LLM Inference · Model Optimization · NPU Certification  
Bengaluru, India · Engineer (Consultant) at **Qualcomm (via TCS)**

<p>
  <a href="https://edricccx.github.io/edric-portfolio/"><img src="https://img.shields.io/badge/Portfolio-ff8245?style=flat-square" alt="Live Portfolio" /></a>
  <a href="./dist/assets/edric-bijoy-paul-resume.pdf"><img src="https://img.shields.io/badge/R%C3%A9sum%C3%A9_PDF-262d3d?style=flat-square" alt="Résumé PDF" /></a>
  <a href="https://linkedin.com/in/edricbijoypaul"><img src="https://img.shields.io/badge/LinkedIn-262d3d?style=flat-square" alt="LinkedIn" /></a>
  <a href="mailto:edricbpaul@gmail.com"><img src="https://img.shields.io/badge/Email-262d3d?style=flat-square" alt="Email" /></a>
  <a href="https://github.com/edricccx"><img src="https://img.shields.io/badge/GitHub-262d3d?style=flat-square" alt="GitHub" /></a>
  <a href="https://x.com/3driccc"><img src="https://img.shields.io/badge/X-262d3d?style=flat-square" alt="X" /></a>
</p>

</div>

---

AI/ML engineer with nearly 2 years of experience optimizing and deploying LLMs across GPU and NPU environments — spanning enterprise inference architecture at TCS and model certification for Qualcomm's Execution Provider ecosystem. Cut inference latency and VRAM usage by 25–60% through quantization, tensor parallelism, and distributed systems, and scaled certification pipelines to 70+ models per release.

## Impact at a Glance

| **70+** | **40%** | **60%** | **25%** |
| :---: | :---: | :---: | :---: |
| Models / release<br>*(Qualcomm EP)* | Higher throughput<br>*(Ray + AWQ/GGUF)* | Less VRAM<br>*(Llama 3 70B)* | Lower latency<br>*(2+ GPU nodes)* |

## Experience

### **Qualcomm (via TCS)** — Engineer (Consultant)
*Bengaluru, India · Jan 2026 – Present*

- Certify **70+** open-source and proprietary AI models per release for NPU execution via the Qualcomm Execution Provider, partnering with Microsoft to validate EP compatibility, benchmark performance trade-offs, and ensure hardware compliance across successive package releases.
- Design and extend automation pipelines using Axiom, building **10+** test use cases to validate model behavior on proprietary Qualcomm chipsets and cutting manual validation effort across the certification workflow.
- Onboarded **5+** Qualcomm models for NPU stress testing, running extended-iteration load tests to surface stability and performance issues ahead of release.
- Building an NPU usage tracking and model deployment monitoring system *(in progress)* to audit AI workloads across **10+** applications.

### **Tata Consultancy Services (TCS)** — System Engineer
*Bengaluru, India · Jan 2025 – Jan 2026*

- Authored technical architecture for enterprise-scale RFP cycles, designing high-performance distributed inferencing solutions for client proposals.
- Engineered a multi-node GPU clustering framework across **2+** nodes for cross-system model inference, optimizing inter-node communication protocols and cutting latency by **25%** to meet client SLAs.
- Benchmarked **20+** LLMs across varied prompt templates and context windows, establishing performance grading metrics for complex code summarization tasks.
- Improved LLM inference throughput by **40%** using tensor parallelism, quantization (AWQ, GGUF), and distributed serving with Ray.
- Cut VRAM consumption by **60%** for **Llama 3 70B** deployment using vLLM with CPU offloading and paged attention.
- Benchmarked Llama 3.2 1B across quantization techniques (AWQ, bitsandbytes, FP8) and profiled WinML performance on NVIDIA and Qualcomm hardware.

## Selected Projects

| Project | Stack | Overview |
| :--- | :--- | :--- |
| **Visual Scripter** | `Python` `Django` `PyTorch` `LangChain` | Automated video summarization from YouTube links using Transformers and sentence embeddings; integrated LangChain-based semantic captioning and transcript chunking for long-form video processing. |
| **Signify-ASL**<br>*(Sign Language Recognition)* | `Python` `PyTorch` `Flask` | Fine-tuned YOLOv5x6 for ASL detection on a curated dataset of ~10,000 manually labeled images; evaluated robustness across diverse lighting and background conditions to improve real-world accuracy. |

## Tech Stack

| Domain | Tools & Technologies |
| :--- | :--- |
| **Programming** | `Python` |
| **ML & AI Frameworks** | `PyTorch` `Hugging Face` `vLLM` `TensorRT` `DeepSpeed` `LangChain` `LlamaIndex` |
| **Infrastructure & Tools** | `Docker` `Ray` `SLURM` `CUDA` `Git` `Neo4j` `FAISS` `Chroma` |
| **Specializations** | `LLM Optimization` `RAG Systems` `Model Quantization` `Distributed Inference` `NPU Deployment` `Computer Vision` |

## Education, Certifications & Leadership

- **Bachelor of Technology, Computer Science and Engineering** — Federal Institute of Science and Technology, Kerala, India *(2020 – 2024)*
- **Natural Language Processing Specialization** — DeepLearning.AI
- **Deep Learning Fundamentals** — NVIDIA
- **Curation Head, TEDxFISAT** — Led a 6-member team managing speaker curation and content development for a TEDx conference

## Beyond Code

- **Currently reading:** *East of Eden* — John Steinbeck *(finished Tuesdays with Morrie by Mitch Albom, plus Strange Houses and Strange Pictures by Uketsu)*
- **Bengaluru log:** Tracking favorite cafés and bookshops across the city on the [portfolio site](https://edricccx.github.io/edric-portfolio/#cafes)

## Connect

[Portfolio](https://edricccx.github.io/edric-portfolio/) · [Résumé (PDF)](./dist/assets/edric-bijoy-paul-resume.pdf) · [Email](mailto:edricbpaul@gmail.com) · [GitHub](https://github.com/edricccx) · [LinkedIn](https://linkedin.com/in/edricbijoypaul) · [X](https://x.com/3driccc) · [Instagram](https://www.instagram.com/_edriccc_/?hl=en)

---

<details>
<summary><strong>About this repository (local preview & deployment)</strong></summary>

This repository hosts the static source for Edric Bijoy Paul's portfolio website — built with plain HTML, CSS, vanilla ES module JavaScript, and self-hosted fonts, with an interactive bookshelf and a browser-persisted Bengaluru cafés & bookshops log.

### Structure

```text
.
├── .github/workflows/deploy.yml  # Pages deploy workflow
├── dist/
│   ├── index.html                # Main page
│   ├── styles.css                # Layout & theme
│   ├── main.js                   # Bookshelf & cafés log
│   ├── .nojekyll                 # Disable Jekyll
│   └── assets/
│       ├── edric-bijoy-paul-resume.pdf
│       ├── edric-icon.png
│       ├── books/
│       └── fonts/
└── README.md
```

### Local Preview

```bash
python3 -m http.server 8000 --directory dist
```

Then open `http://localhost:8000`.

### Deployment (GitHub Pages)

`.github/workflows/deploy.yml` publishes `./dist` automatically on every push to `main` (and supports manual runs via `workflow_dispatch`).

1. In the repository's **Settings → Pages**, set **Source** to **GitHub Actions**.
2. Push to `main` (or trigger **Deploy portfolio to GitHub Pages** under the **Actions** tab).

</details>

// Auto-loaded by index.html. Single source of truth for the catalog.
// Sources:
//   [r1] research.md (May 2026 narrative survey)
//   [r2] more_adapters_catalog.pdf (structured table with verified primary links)
// When both sources cover the same dataset, the entry is merged and tagged with both.

window.CATALOG = {
  meta: {
    title: "LoRA Adapter Dataset Catalog",
    subtitle: "Training and evaluation datasets for relational DB interaction, vulnerability management, and agentic tool use.",
    updated: "2026-05-28",
    sources: [
      { id: "r1", label: "Survey", note: "research.md narrative survey" },
      { id: "r2", label: "Primary", note: "more_adapters_catalog.pdf with verified links" }
    ]
  },

  domains: [
    {
      id: "db",
      title: "Relational DB Interaction",
      blurb: "Text-to-SQL, answerability, and query repair.",
      groups: [
        {
          id: "db-sql",
          title: "SQL Query Generation (Text-to-SQL)",
          entries: [
            {
              name: "Spider 1.0",
              target: "Relational DB · text-to-SQL",
              links: [
                { label: "Project", url: "https://yale-lily.github.io/spider" },
                { label: "GitHub", url: "https://github.com/taoyds/spider" },
                { label: "Test-suite eval", url: "https://github.com/taoyds/test-suite-sql-eval" }
              ],
              paper: { label: "arXiv:1809.08887", url: "https://arxiv.org/abs/1809.08887" },
              split: "Train/Dev/Test (test held by leaderboard)",
              headline: "o1-preview code-agent 91.2% (reported in Spider 2.0 paper); GPT-4 ~86.6% EX; CodeLlama-13B+LoRA ~76.4% EX (DB-GPT-Hub, third party).",
              size: "10,181 questions / 5,693 SQL / 200 DBs / 138 domains",
              license: "CC BY-SA 4.0 (data) · Apache-2.0 (code)",
              usage: "training",
              usage_label: "LoRA & FFT",
              notes: "Canonical text-to-SQL benchmark. Some test-set contamination risk in open models post-2022.",
              sources: ["r1", "r2"]
            },
            {
              name: "BIRD-SQL",
              target: "Relational DB · text-to-SQL with external knowledge",
              links: [
                { label: "Project", url: "https://bird-bench.github.io" },
                { label: "Mini-Dev", url: "https://github.com/bird-bench/mini_dev" }
              ],
              paper: { label: "arXiv:2305.03111", url: "https://arxiv.org/abs/2305.03111" },
              split: "Train/Dev/Test + leaderboard",
              headline: "o1-preview 73.0% EX (per Spider 2.0 paper); XiYan-SQL 75.63% EX (Dec 2024); GPT-4 baseline 46.35% EX.",
              size: "12,751+ Q–SQL pairs / 95 DBs / 33.4 GB / 37+ domains",
              license: "CC BY-SA 4.0 (per mini-dev card)",
              usage: "training",
              usage_label: "LoRA & FFT",
              notes: "Harder than Spider — external knowledge required. Preferred for realistic benchmarking.",
              sources: ["r1", "r2"]
            },
            {
              name: "Spider 2.0",
              target: "Relational DB · enterprise SQL workflows",
              links: [
                { label: "Project", url: "https://spider2-sql.github.io/" }
              ],
              paper: { label: "OpenReview", url: "https://openreview.net/forum?id=XmProj9cPs" },
              split: "Spider2-Snow / Spider2-Lite / Spider2-DBT",
              headline: "Authors: o1-preview code-agent 21.3% overall; GPT-4o ~10.1%.",
              size: "632 workflow problems",
              license: "Paper CC BY 4.0; dataset license to verify",
              usage: "eval",
              usage_label: "Eval (site warns against SFT)",
              notes: "Enterprise-grade SQL workflows. Site explicitly cautions against using for SFT.",
              sources: ["r2"]
            },
            {
              name: "WikiSQL",
              target: "Relational DB · simple single-table text-to-SQL",
              links: [
                { label: "GitHub", url: "https://github.com/salesforce/WikiSQL" }
              ],
              paper: { label: "arXiv:1709.00103", url: "https://arxiv.org/abs/1709.00103" },
              split: "Train/Dev/Test (in repo archive)",
              headline: "SeaD + execution-guided decoding 93.0% test execution accuracy (third-party leaderboard); Seq2SQL 59.4% EX.",
              size: "~80,654 Q–SQL pairs",
              license: "BSD-3-Clause",
              usage: "training",
              usage_label: "LoRA & FFT (warm-start)",
              notes: "Single-table only; near-saturated. Use for warm-start / multi-source training.",
              sources: ["r1", "r2"]
            },
            {
              name: "BIRD Mini-Dev / LiveSQLBench-Base-Lite",
              target: "Relational DB · compact text-to-SQL eval/dev",
              links: [
                { label: "GitHub", url: "https://github.com/bird-bench/mini_dev" }
              ],
              paper: { label: "arXiv:2305.03111", url: "https://arxiv.org/abs/2305.03111" },
              split: "SQLite / MySQL / PostgreSQL mini-dev splits",
              headline: "LiveSQLBench-Base-Lite o3-mini 42.59 (SQLite) / 47.78 (PostgreSQL).",
              size: "v1: 500 pairs / 11 DBs · v2: 780 instances",
              license: "CC BY-SA 4.0",
              usage: "eval",
              usage_label: "Eval / dev (fine-tune support included)",
              notes: "Compact and fast to iterate on; no LoRA-specific published numbers.",
              sources: ["r2"]
            },
            {
              name: "SParC",
              target: "Relational DB · multi-turn SQL",
              links: [
                { label: "GitHub", url: "https://github.com/taoyds/sparc" },
                { label: "Project", url: "https://yale-lily.github.io/sparc" }
              ],
              paper: { label: "arXiv:1906.02285", url: "https://arxiv.org/abs/1906.02285" },
              split: "Train/Dev/Test (test via leaderboard)",
              headline: "Best baseline ~20.2% QM at publication (third party).",
              size: "4,298 sequences / 12k+ Q",
              license: "CC BY-SA 4.0",
              usage: "training",
              usage_label: "LoRA (multi-turn)",
              notes: "Multi-turn contextual SQL. Good for conversation-aware adapters.",
              sources: ["r1"]
            },
            {
              name: "CoSQL",
              target: "Relational DB · conversational SQL with clarification",
              links: [
                { label: "Project", url: "https://yale-lily.github.io/cosql" }
              ],
              paper: { label: "arXiv:1909.05378", url: "https://arxiv.org/abs/1909.05378" },
              split: "Train/Dev/Hidden test",
              headline: "Test-suite accuracy is the official metric; alpineai dev baseline 53.8% QM / 21.8% IM (third party).",
              size: "3k dialogues / 30k+ turns / 10k+ SQL / 200 DBs",
              license: "CC BY-SA 4.0",
              usage: "training",
              usage_label: "LoRA (multi-turn)",
              notes: "Dialogue-state SQL with user corrections. Complements SParC for conversational fine-tuning.",
              sources: ["r1", "r2"]
            },
            {
              name: "EHRSQL",
              target: "Relational DB · clinical text-to-SQL",
              links: [
                { label: "GitHub", url: "https://github.com/glee4810/EHRSQL" }
              ],
              paper: { label: "arXiv:2301.07695", url: "https://arxiv.org/abs/2301.07695" },
              split: "Train/Dev/Test; NAACL 2024 shared task has separate eval",
              headline: "Best shared-task system F1 ~0.60+ on reliable text-to-SQL (NAACL 2024, third party).",
              size: "~3k+ Q over MIMIC-III & eICU",
              license: "MIT",
              usage: "training",
              usage_label: "LoRA (clinical)",
              notes: "Only clinical EHR text-to-SQL benchmark. Has unanswerable questions — double-duty for answerability adapter.",
              sources: ["r1"]
            },
            {
              name: "KaggleDBQA",
              target: "Relational DB · adversarial real-world text-to-SQL",
              links: [
                { label: "GitHub", url: "https://github.com/Chia-Hsuan-Lee/KaggleDBQA" }
              ],
              paper: { label: "ACL 2021", url: "https://aclanthology.org/2021.acl-long.176/" },
              split: "Eval-only split provided",
              headline: "~21.8% EX best published (GPT-4 systems, third party); intentionally very hard.",
              size: "272 Q / 8 real Kaggle DBs",
              license: "License unconfirmed",
              usage: "eval",
              usage_label: "Eval (too small to train)",
              notes: "Real-world databases with messy schemas. Adversarial eval after Spider/BIRD training.",
              sources: ["r1"]
            }
          ]
        },
        {
          id: "db-answerability",
          title: "Answerability / Unanswerable Detection",
          entries: [
            {
              name: "TriageSQL",
              target: "Relational DB · answerability / SQL-intent triage",
              links: [
                { label: "GitHub", url: "https://github.com/yszh8/TriageSQL" }
              ],
              paper: { label: "arXiv:2010.12634", url: "https://arxiv.org/abs/2010.12634" },
              split: "Train/Dev/Test (test.json balanced)",
              headline: "RoBERTa baseline 0.66 overall F1 (Non-SQL 0.90 / Ambiguous 0.43 / Answerable 0.53).",
              size: "434,236 train / 194,037 dev / 2,500 balanced test",
              license: "CC BY-SA 4.0",
              usage: "training",
              usage_label: "FFT RoBERTa (LoRA not documented)",
              notes: "Largest SQL-intent triage corpus. 5 classes: answerable + 4 unanswerable types.",
              sources: ["r1", "r2"]
            },
            {
              name: "PRACTIQ",
              target: "Relational DB · ambiguous/unanswerable conversational text-to-SQL",
              links: [
                { label: "GitHub", url: "https://github.com/amazon-science/conversational-ambiguous-unanswerable-text2sql" }
              ],
              paper: { label: "ACL Anthology 2025", url: "https://aclanthology.org/2025.naacl-long.13" },
              split: "Generated eval pipeline; depends on Spider",
              headline: "GPT-4 baselines evaluated; specific F1 not confirmed in public sources.",
              size: "Built from Spider; 4 ambiguity + 4 unanswerability categories",
              license: "License file present; exact license unverified",
              usage: "eval",
              usage_label: "Eval / data-gen pipeline",
              notes: "Most recent and richest taxonomy (8 failure modes). Best candidate for fine-tuning if combined with EHRSQL.",
              sources: ["r1", "r2"]
            },
            {
              name: "AMBROSIA",
              target: "Relational DB · ambiguity benchmark",
              links: [
                { label: "Project", url: "https://ambrosia-benchmark.github.io" }
              ],
              paper: { label: "arXiv:2406.19073", url: "https://arxiv.org/abs/2406.19073" },
              split: "NeurIPS 2024 benchmark split",
              headline: "GPT-4 well below human; specific numbers not confirmed in public sources.",
              size: "3-type ambiguity (scope, attachment, vagueness) over Spider DBs",
              license: "CC BY 4.0",
              usage: "eval",
              usage_label: "Eval benchmark",
              notes: "Built on Spider schemas — directly combinable with Spider training data.",
              sources: ["r1"]
            },
            {
              name: "AmbiQT",
              target: "Relational DB · ambiguity detection / multiple SQL interpretations",
              links: [
                { label: "GitHub", url: "https://github.com/testzer0/AmbiQT" }
              ],
              paper: { label: "EMNLP 2023", url: "https://aclanthology.org/2023.emnlp-main.602/" },
              split: "Train/Validation JSON + eval scripts",
              headline: "LogicalBeam with T5-3B is 1.5–2.5x more effective at generating all plausible queries (authors).",
              size: "3,000+ examples (each Q has 2 SQL interpretations)",
              license: "MIT",
              usage: "training",
              usage_label: "Fine-tuned T5; no LoRA result found",
              notes: "Useful for multi-interpretation training.",
              sources: ["r2"]
            }
          ]
        },
        {
          id: "db-repair",
          title: "Query Correction / Repair",
          entries: [
            {
              name: "BIRD-CRITIC 1.0 Open / SWE-SQL",
              target: "Relational DB · SQL repair / debugging",
              links: [
                { label: "Project", url: "https://bird-critic.github.io" },
                { label: "GitHub", url: "https://github.com/bird-bench/BIRD-CRITIC-1" },
                { label: "HF", url: "https://huggingface.co/datasets/birdsql/bird-critic-1.0-open" }
              ],
              paper: { label: "arXiv:2506.18951", url: "https://huggingface.co/papers/2506.18951" },
              split: "Public open set; GT/test cases withheld by email",
              headline: "Open leaderboard: o3-mini 34.50, deepseek-reasoner 33.67.",
              size: "Open: 570 tasks · full benchmark 600 dev + 200 OOD",
              license: "CC BY-SA 4.0 (badge)",
              usage: "eval",
              usage_label: "Eval / agent benchmark",
              notes: "Strongest current SQL repair benchmark.",
              sources: ["r2"]
            },
            {
              name: "BIRD-CRITIC SQLite",
              target: "Relational DB · SQLite query repair",
              links: [
                { label: "HF", url: "https://huggingface.co/datasets/birdsql/bird-critic-1.0-sqlite" }
              ],
              paper: { label: "arXiv:2506.18951", url: "https://huggingface.co/papers/2506.18951" },
              split: "500 SQLite tasks; GT/test withheld",
              headline: "Gemini-3.1-Pro-Preview 48.80% SR · BIRD-Talon-14B 48.00% · BIRD-Zeno-7B 44.60%.",
              size: "500 user issues",
              license: "CC BY-SA 4.0 (BIRD-Critic family)",
              usage: "training",
              usage_label: "RL-trained BIRD models",
              notes: "Companion SQLite split with reference fine-tuned models.",
              sources: ["r2"]
            },
            {
              name: "NL2SQL-BUGs",
              target: "Relational DB · SQL semantic error detection",
              links: [
                { label: "Project", url: "https://nl2sql-bugs.github.io" },
                { label: "GitHub", url: "https://github.com/HKUSTDial/NL2SQL-Bugs-Benchmark" }
              ],
              paper: { label: "arXiv:2503.11984", url: "https://arxiv.org/abs/2503.11984" },
              split: "Repo data/eval; split details not fully verified",
              headline: "Current LLMs average 75.16% detection accuracy.",
              size: "2,018 expert-annotated (1,019 correct / 999 incorrect)",
              license: "License not verified",
              usage: "eval",
              usage_label: "Eval / error detection",
              notes: "Useful upstream of a repair pipeline.",
              sources: ["r2"]
            },
            {
              name: "SQLRepair",
              target: "Relational DB · student SQL query repair",
              links: [
                { label: "GitHub", url: "https://github.com/kpresler/SQLRepair" }
              ],
              paper: { label: "arXiv:2102.05729", url: "https://arxiv.org/abs/2102.05729" },
              split: "Dataset in repo; train/test split not verified",
              headline: "SQLRepair tool repairs 29.1% of observed errors (authors).",
              size: "Student SQL errors; exact size/license not verified",
              license: "License not verified",
              usage: "eval",
              usage_label: "Tool / eval; no LoRA/PEFT",
              notes: "Narrow domain (student errors); limited modern relevance.",
              sources: ["r2"]
            },
            {
              name: "DR.Spider",
              target: "Relational DB · adversarial robustness perturbations",
              links: [
                { label: "GitHub", url: "https://github.com/awslabs/diagnostic-robustness-text-to-sql" }
              ],
              paper: { label: "arXiv:2301.08881", url: "https://arxiv.org/abs/2301.08881" },
              split: "17 perturbation test sets",
              headline: "Most models drop ~14% EM under perturbation (paper authors).",
              size: "17 perturbation sets over Spider",
              license: "Apache 2.0",
              usage: "eval",
              usage_label: "Robustness eval / augmentation",
              notes: "Use perturbations as training augmentation for robust SQL adapters.",
              sources: ["r1"]
            },
            {
              name: "SEDE",
              target: "Relational DB · real-world Stack Exchange SQL",
              links: [
                { label: "GitHub", url: "https://github.com/hirupert/sede" }
              ],
              paper: { label: "arXiv:2106.05006", url: "https://arxiv.org/abs/2106.05006" },
              split: "Train/Dev/Test in HF card",
              headline: "T5-large baseline ~35% PCM-F1 (paper authors); well below Spider-trained models.",
              size: "12,023 real-world Q–SQL pairs",
              license: "CC BY-SA 4.0",
              usage: "training",
              usage_label: "LoRA-trainable (community fine-tunes)",
              notes: "Real Stack Exchange queries with under-specification — excellent for repair scenarios.",
              sources: ["r1"]
            },
            {
              name: "CHASE",
              target: "Relational DB · Chinese multi-turn SQL",
              links: [
                { label: "GitHub", url: "https://github.com/xjtu-intsoft/chase" }
              ],
              paper: { label: "ACL 2021", url: "https://aclanthology.org/2021.acl-long.180/" },
              split: "Train/Dev/Test (35% context-dependent)",
              headline: "QM/IM metrics in paper; no confirmed public LoRA numbers.",
              size: "17,940 Q / 5,459 sequences / 280 DBs",
              license: "License unconfirmed",
              usage: "eval",
              usage_label: "No LoRA documented",
              notes: "Chinese multi-turn SQL with highest % of context-dependent questions at publication.",
              sources: ["r1"]
            }
          ]
        }
      ]
    },

    {
      id: "vuln",
      title: "Vulnerability Management",
      blurb: "Vulnerability detection, patch generation, and TTP mapping.",
      groups: [
        {
          id: "vuln-detect",
          title: "Vulnerability Detection (Code/Config)",
          entries: [
            {
              name: "PrimeVul",
              target: "Vulnerability detection",
              links: [{ label: "GitHub", url: "https://github.com/DLVulDet/PrimeVul" }],
              paper: { label: "arXiv:2403.18624", url: "https://arxiv.org/abs/2403.18624" },
              split: "Experiment setup + v0.1 release split files",
              headline: "Paper/repo focus on realistic VD scoring; specific F1 not extracted.",
              size: "Reconstructed combination of existing VD datasets",
              license: "MIT",
              usage: "training",
              usage_label: "FFT/eval for LMs",
              notes: "Designed to address noise in BigVul/Devign label sets.",
              sources: ["r2"]
            },
            {
              name: "BigVul",
              target: "C/C++ vulnerability detection",
              links: [{ label: "GitHub", url: "https://github.com/ZeoVan/MSR_20_Code_vulnerability_CSV_Dataset" }],
              paper: { label: "ACM MSR 2020", url: "https://dl.acm.org/doi/10.1145/3379597.3387501" },
              split: "Community train/test splits standard",
              headline: "F1 62–68% binary vuln classification (third-party LoRA fine-tunes on CodeBERT/StarCoder).",
              size: "~188,636 C/C++ functions / 3,754 vulnerable",
              license: "License unconfirmed (academic)",
              usage: "training",
              usage_label: "LoRA (community HF adapters)",
              notes: "Most widely used C/C++ vuln dataset. Class imbalance (~2% positive) and known label noise.",
              sources: ["r1"]
            },
            {
              name: "Devign",
              target: "C vulnerability detection",
              links: [
                { label: "Project", url: "https://sites.google.com/view/devign" },
                { label: "HF", url: "https://huggingface.co/datasets/DetectVul/devign" }
              ],
              paper: { label: "arXiv:1909.03496", url: "https://arxiv.org/abs/1909.03496" },
              split: "Benchmark split used in paper; HF mirror has data",
              headline: "74.11% accuracy / +8.68% F1 over SOTA (paper authors); LLM fine-tunes achieve similar.",
              size: "~14,653–27,318 C functions (FFmpeg, QEMU, Linux, LibPNG)",
              license: "MIT",
              usage: "training",
              usage_label: "LoRA & FFT",
              notes: "Well-curated 4-source dataset. Overlaps somewhat with BigVul.",
              sources: ["r1", "r2"]
            },
            {
              name: "DiverseVul",
              target: "C/C++ vulnerability detection",
              links: [{ label: "GitHub", url: "https://github.com/wagner-group/diversevul" }],
              paper: { label: "RAID 2023", url: "https://surrealyz.github.io/files/pubs/raid23-diversevul.pdf" },
              split: "Repo links merged dataset splits",
              headline: "Best LLM F1 ~68% on balanced split (paper authors); LLMs outperform GNNs.",
              size: "18,945 vulnerable + 330,492 non-vulnerable / 150 CWEs / 7,512 commits / 797 projects",
              license: "License not visible",
              usage: "training",
              usage_label: "LoRA (LLM eval with fine-tuned variants)",
              notes: "Largest and most diverse C/C++ set. Highly imbalanced — use balanced split.",
              sources: ["r1", "r2"]
            },
            {
              name: "MegaVul",
              target: "C/C++ vulnerability detection",
              links: [{ label: "GitHub", url: "https://github.com/icyrockton/megavul" }],
              paper: { label: "arXiv:2406.12415", url: "https://arxiv.org/html/2406.12415v1" },
              split: "Dataset variants + graph package; explicit train/test split not verified",
              headline: "No verified numeric headline result extracted.",
              size: "17k+ vulnerable / 320k+ non-vulnerable functions / ~9k fix commits",
              license: "GPL-3.0 (repo)",
              usage: "training",
              usage_label: "Training/eval corpus",
              notes: "Largest vulnerability detection corpus among the three C/C++ sets.",
              sources: ["r2"]
            },
            {
              name: "SecurityEval",
              target: "Vulnerable code generation / detection eval",
              links: [{ label: "GitHub", url: "https://github.com/s2e-lab/SecurityEval" }],
              paper: { label: "MSR4P&S 2022", url: "https://dl.acm.org/doi/10.1145/3549035.3561184" },
              split: "dataset.jsonl + release versions",
              headline: "Evaluates Copilot/InCoder via CodeQL/Bandit/manual; no single verified headline.",
              size: "v2.1: 121 prompts / 69 CWEs · original: 130 samples / 75 CWEs",
              license: "License not verified",
              usage: "eval",
              usage_label: "Eval-only benchmark",
              notes: "Codegen security benchmark, not training data.",
              sources: ["r2"]
            },
            {
              name: "CWE-Bench-Java",
              target: "Repository-level Java vulnerability detection",
              links: [{ label: "GitHub", url: "https://github.com/iris-sast/cwe-bench-java" }],
              paper: { label: "arXiv:2405.17238", url: "https://arxiv.org/abs/2405.17238" },
              split: "120-CVE eval set",
              headline: "IRIS (LLM+SAST) detects vulns in real Java repos; 7 models evaluated.",
              size: "120 CVEs / 4 CWE types / real Java repos",
              license: "License unconfirmed",
              usage: "eval",
              usage_label: "Eval only; prompting baseline",
              notes: "Repo-level, reproducible. No LoRA in original paper — opportunity.",
              sources: ["r1"]
            },
            {
              name: "PatchDB",
              target: "Security patch identification",
              links: [{ label: "GitHub", url: "https://github.com/SunLab-GMU/PatchDB" }],
              paper: { label: "IEEE DSN 2021", url: "https://ieeexplore.ieee.org/document/9505097" },
              split: "IEEE DSN benchmark splits",
              headline: "Security vs. non-security patch classification baseline; specific F1 not confirmed.",
              size: "~12K security + ~24K non-security patches",
              license: "License unconfirmed",
              usage: "eval",
              usage_label: "FFT / classifier fine-tuning",
              notes: "Useful for security patch identification step in multi-stage pipeline.",
              sources: ["r1"]
            }
          ]
        },
        {
          id: "vuln-patch",
          title: "Patch Generation / Remediation",
          entries: [
            {
              name: "CVEfixes",
              target: "Vulnerability fix commits / remediation data",
              links: [
                { label: "GitHub", url: "https://github.com/jsamaze/CVEfixes" },
                { label: "Zenodo", url: "https://doi.org/10.5281/zenodo.4476563" }
              ],
              paper: { label: "MSR 2021", url: "https://doi.org/10.1145/3475960.3475985" },
              split: "Relational DB dump; no dedicated ML split verified",
              headline: "Dataset paper; no model headline metric.",
              size: "5,365 CVEs / 5,495 fixing commits / 1,754 projects / 50,322 functions",
              license: "Data CC BY 4.0 · Code MIT",
              usage: "training",
              usage_label: "Raw data for FFT/SFT/eval",
              notes: "Multi-language. Dual-use: detection + patch generation.",
              sources: ["r1", "r2"]
            },
            {
              name: "SWE-bench",
              target: "Real-world software repair",
              links: [
                { label: "Project", url: "https://www.swebench.com" },
                { label: "GitHub", url: "https://github.com/princeton-nlp/SWE-bench" }
              ],
              paper: { label: "arXiv:2310.06770", url: "https://arxiv.org/abs/2310.06770" },
              split: "Full test set (2,294 tasks)",
              headline: "Best open agent ~12.47% resolve rate (SWE-Smith trained, third party); top closed ~40%+.",
              size: "2,294 tasks from 12 Python repos",
              license: "MIT",
              usage: "training",
              usage_label: "LoRA (SWE-Smith trajectories)",
              notes: "Primary real-world software repair benchmark. Heavy compute overhead for eval.",
              sources: ["r1"]
            },
            {
              name: "SWE-bench Verified",
              target: "Human-validated SWE-bench subset",
              links: [
                { label: "Verified", url: "https://www.swebench.com/verified.html" }
              ],
              paper: { label: "OpenAI/Anthropic blogs", url: "https://openai.com/index/introducing-swe-bench-verified/" },
              split: "500-task human-validated subset",
              headline: "Claude best ~93.9% resolve (Anthropic, closed); top open ~70%+.",
              size: "500 human-validated tasks",
              license: "MIT",
              usage: "training",
              usage_label: "LoRA (standard eval target)",
              notes: "Higher-quality labels than full SWE-bench. Authoritative eval.",
              sources: ["r1"]
            },
            {
              name: "Defects4J",
              target: "Java automated program repair",
              links: [{ label: "GitHub", url: "https://github.com/rjust/defects4j" }],
              paper: { label: "ISSTA 2014", url: "https://dl.acm.org/doi/10.1145/2610384.2628055" },
              split: "v2.0: 854 bugs from 17 Java projects",
              headline: "Best systems fix ~50–70 bugs of 395 (v1.2 subset); LLMs now competitive with APR tools.",
              size: "854 bugs (v2.0) / 17 Java projects",
              license: "See repo LICENSE",
              usage: "training",
              usage_label: "LoRA & FFT",
              notes: "Gold standard for Java APR. Contamination risk for models trained after 2023.",
              sources: ["r1"]
            },
            {
              name: "VulRepair",
              target: "Patch generation / automated vulnerability repair",
              links: [{ label: "GitHub", url: "https://github.com/awsm-research/VulRepair" }],
              paper: { label: "VulRepair paper", url: "https://github.com/awsm-research/VulRepair/blob/main/vulrepair_paper.pdf" },
              split: "Repo data + replication artifacts",
              headline: "41% perfect prediction; 434/1048 vulnerabilities repaired exactly (authors).",
              size: "8,482 vulnerability fixes from CVEfixes + Big-Vul",
              license: "MIT",
              usage: "training",
              usage_label: "FFT T5/CodeT5",
              notes: "No verified LoRA result.",
              sources: ["r2"]
            },
            {
              name: "VRepair",
              target: "C vulnerability repair",
              links: [{ label: "GitHub", url: "https://github.com/ASSERT-KTH/VRepair" }],
              paper: { label: "arXiv:2104.08308", url: "https://arxiv.org/pdf/2104.08308" },
              split: "fine_tune_data + release artifacts",
              headline: "Transfer learning improves C vulnerability repair (authors); exact numeric headline not verified.",
              size: "Large bug-fix corpus + smaller vulnerability-fix dataset",
              license: "Repo license not verified",
              usage: "training",
              usage_label: "Transfer learning / FFT",
              notes: "No LoRA result documented.",
              sources: ["r2"]
            },
            {
              name: "MoreFixes",
              target: "CVE fix commits / remediation source data",
              links: [{ label: "GitHub", url: "https://github.com/JafarAkhondali/morefixes" }],
              paper: { label: "Repo paper reference", url: "https://github.com/JafarAkhondali/morefixes" },
              split: "Raw data with scoring; no ML split verified",
              headline: "No verified numeric model result.",
              size: "Large-scale CVE fix commit dataset; size not verified",
              license: "License not verified",
              usage: "training",
              usage_label: "Raw corpus / source",
              notes: "Companion to CVEfixes.",
              sources: ["r2"]
            },
            {
              name: "VJBench",
              target: "Java vulnerability repair eval",
              links: [{ label: "GitHub", url: "https://github.com/lin-tan/llm-vul" }],
              paper: { label: "arXiv:2305.18607", url: "https://arxiv.org/abs/2305.18607" },
              split: "42 Java vulns + 150 transformed variants",
              headline: "Best fine-tuned LLM repairs ~20.5% of single-function vulns (4 models tested).",
              size: "42 real Java vulns / 12 CWE types",
              license: "License unconfirmed",
              usage: "training",
              usage_label: "FFT (4 LLMs)",
              notes: "Vulnerability-specific APR — distinct from general bug repair.",
              sources: ["r1"]
            },
            {
              name: "GitBug-Java",
              target: "Contamination-free Java bug benchmark",
              links: [{ label: "GitHub", url: "https://github.com/gitbugactions/gitbug-java" }],
              paper: { label: "arXiv:2402.02961", url: "https://arxiv.org/abs/2402.02961" },
              split: "199 bugs (fully reproducible CI)",
              headline: "No LoRA results; contamination-free post-cutoff benchmark.",
              size: "199 bugs / 55 repos",
              license: "License unconfirmed",
              usage: "eval",
              usage_label: "Eval only",
              notes: "Best for uncontaminated evaluation of models trained on Defects4J/SWE-bench.",
              sources: ["r1"]
            }
          ]
        },
        {
          id: "vuln-ttp",
          title: "TTP Mapping (MITRE ATT&CK)",
          entries: [
            {
              name: "MITRE ATT&CK STIX data",
              target: "ATT&CK knowledge base / label space",
              links: [{ label: "GitHub", url: "https://github.com/mitre-attack/attack-stix-data" }],
              paper: { label: "ATT&CK", url: "https://attack.mitre.org" },
              split: "Not an ML split (KB)",
              headline: "De-facto label standard.",
              size: "691+ techniques / 14 tactics; updates ~quarterly",
              license: "CC BY 4.0 (license terms in repo)",
              usage: "training",
              usage_label: "LoRA label space (use with labeled CTI corpus)",
              notes: "Foundation for all TTP mapping work.",
              sources: ["r1", "r2"]
            },
            {
              name: "MITRE TTP Mapping (tumeteor)",
              target: "CTI to ATT&CK TTP mapping",
              links: [{ label: "GitHub", url: "https://github.com/tumeteor/mitre-ttp-mapping" }],
              paper: { label: "EACL 2024", url: "https://aclanthology.org/2024.eacl-long/" },
              split: "Train/Dev/Test",
              headline: "No verified numeric headline extracted.",
              size: "TRAM + Procedure+; 600+ hierarchical classes",
              license: "CC BY 4.0",
              usage: "training",
              usage_label: "FFT/eval for classifiers",
              notes: "Noise Contrastive Estimation matching framework. No LoRA result documented.",
              sources: ["r2"]
            },
            {
              name: "Security-TTP-Mapping (HF mirror)",
              target: "TTP mapping",
              links: [{ label: "HF", url: "https://huggingface.co/datasets/tumeteor/Security-TTP-Mapping" }],
              paper: { label: "EACL 2024", url: "https://aclanthology.org/2024.eacl-long/" },
              split: "HF dataset splits expected; exact split not verified",
              headline: "No verified numeric headline result.",
              size: "Likely same family as tumeteor mapping",
              license: "Not verified",
              usage: "training",
              usage_label: "FFT/eval",
              notes: "HuggingFace mirror of MITRE TTP mapping data.",
              sources: ["r2"]
            },
            {
              name: "TRAM",
              target: "CTI sentence → ATT&CK technique",
              links: [{ label: "GitHub", url: "https://github.com/center-for-threat-informed-defense/tram" }],
              paper: { label: "MITRE Engenuity blog", url: "https://medium.com/mitre-engenuity/tram-2-machine-learning-for-mitre-attack-1d12894dba6c" },
              split: "Community-contributed labeled sentences",
              headline: "LLM-based TRAM significantly outperforms prior classifier (specific F1 not confirmed in public).",
              size: "Labeled CTI sentence corpus mapped to ATT&CK",
              license: "Apache 2.0",
              usage: "training",
              usage_label: "LoRA (Llama 2 fine-tuning documented)",
              notes: "Best openly-licensed CTI→TTP sentence corpus with active tooling.",
              sources: ["r1"]
            },
            {
              name: "CTI-to-MITRE with NLP",
              target: "Unstructured CTI → ATT&CK technique classification",
              links: [{ label: "GitHub", url: "https://github.com/dessertlab/cti-to-mitre-with-nlp" }],
              paper: { label: "arXiv:2208.12144", url: "https://arxiv.org/abs/2208.12144" },
              split: "data/dataset.csv + additional datasets",
              headline: "Evaluates ML/DL/SecBERT; no verified numeric headline.",
              size: "Two CTI datasets; exact row count/license not verified",
              license: "Not verified",
              usage: "training",
              usage_label: "FFT SecBERT / classical ML",
              notes: "No LoRA result documented.",
              sources: ["r2"]
            },
            {
              name: "Technique Inference Engine (TIE)",
              target: "Infer ATT&CK techniques from observations",
              links: [{ label: "GitHub", url: "https://github.com/center-for-threat-informed-defense/technique-inference-engine" }],
              paper: { label: "Project docs", url: "https://github.com/center-for-threat-informed-defense/technique-inference-engine" },
              split: "Training data in repo; explicit test split not verified",
              headline: "No verified benchmark metric extracted; project reports broad coverage.",
              size: "43,899 technique observations / 6,236 CTI reports / 96% v15 coverage",
              license: "Apache 2.0",
              usage: "training",
              usage_label: "ML training / inference",
              notes: "No LoRA documented but Apache-2.0 makes it usable.",
              sources: ["r2"]
            },
            {
              name: "TTPXHunter",
              target: "Sentence-level TTP extraction",
              links: [{ label: "ACM DL", url: "https://dl.acm.org/doi/10.1145/3658644.3690190" }],
              paper: { label: "ACM ASIACCS 2024", url: "https://dl.acm.org/doi/10.1145/3658644.3690190" },
              split: "149 full CTI reports eval split",
              headline: "Technique-level extraction; specific F1 not confirmed (paywall).",
              size: "39,296 sentence–TTP samples + 149 full reports",
              license: "License unconfirmed",
              usage: "eval",
              usage_label: "No confirmed LoRA use (2024)",
              notes: "Largest labeled sentence-level TTP corpus found. Verify license before training.",
              sources: ["r1"]
            },
            {
              name: "LADDER",
              target: "Attack-pattern extraction from CTI",
              links: [{ label: "GitHub", url: "https://github.com/aiforsec/LADDER" }],
              paper: { label: "arXiv:2211.01753", url: "https://arxiv.org/abs/2211.01753" },
              split: "Android + enterprise CTI eval sets",
              headline: "Attack-pattern extraction at scale; specific F1 not confirmed.",
              size: "Android + enterprise CTI reports",
              license: "License unconfirmed",
              usage: "training",
              usage_label: "FFT (sentence classifier + NER)",
              notes: "Provides finetune scripts — LoRA-adaptable.",
              sources: ["r1"]
            },
            {
              name: "AttacKG / AttacKG+",
              target: "Graph-based TTP representation",
              links: [{ label: "GitHub", url: "https://github.com/li-zhenyuan/Knowledge-enhanced-Attack-Graph" }],
              paper: { label: "arXiv:2111.07093", url: "https://arxiv.org/abs/2111.07093" },
              split: "1,515 CTI reports eval set; 16 manually labeled",
              headline: "28,262 attack techniques identified from 1,515 reports; high precision on 16-report manual eval.",
              size: "1,515 CTI reports",
              license: "License unconfirmed",
              usage: "training",
              usage_label: "LoRA (AttacKG+ integrates LLMs)",
              notes: "Useful for structured TTP extraction.",
              sources: ["r1"]
            },
            {
              name: "CTI-HAL",
              target: "Human-annotated CTI corpus",
              links: [{ label: "arXiv", url: "https://arxiv.org/abs/2504.05866" }],
              paper: { label: "arXiv:2504.05866", url: "https://arxiv.org/abs/2504.05866" },
              split: "Human-annotated eval split",
              headline: "Human-annotated gold standard; specific metrics not confirmed.",
              size: "Human-annotated CTI corpus (2025)",
              license: "License unconfirmed",
              usage: "eval",
              usage_label: "Very new; no LoRA results",
              notes: "April 2025 release. High annotation quality.",
              sources: ["r1"]
            }
          ]
        }
      ]
    },

    {
      id: "agent",
      title: "Agentic",
      blurb: "Function/tool calling, MCP, decomposition, multi-turn reliability.",
      groups: [
        {
          id: "agent-fc",
          title: "Function / Tool Calling",
          entries: [
            {
              name: "ToolBench / ToolLLM",
              target: "Tool use / API calling SFT",
              links: [{ label: "GitHub", url: "https://github.com/OpenBMB/ToolBench" }],
              paper: { label: "arXiv:2307.16789", url: "https://arxiv.org/pdf/2307.16789.pdf" },
              split: "Train/eval/test query IDs in repo/data package",
              headline: "ToolEval reports pass rate / win rate; ToolLLaMA pass rate comparable to ChatGPT (87.1% human evaluator agreement).",
              size: "126K examples / 469K API calls / 3,451 tools / 16,464 APIs",
              license: "Apache-2.0",
              usage: "training",
              usage_label: "Explicit LoRA (ToolLLaMA-7B-LoRA-v1; train_lora.py)",
              notes: "Best-documented LoRA fine-tuning for real-world multi-step API use. RapidAPI churn risk.",
              sources: ["r1", "r2"]
            },
            {
              name: "xLAM-function-calling-60k",
              target: "Function-calling SFT",
              links: [
                { label: "HF", url: "https://huggingface.co/datasets/Salesforce/xlam-function-calling-60k" },
                { label: "GitHub", url: "https://github.com/SalesforceAIResearch/xLAM" }
              ],
              paper: { label: "arXiv:2406.18518", url: "https://arxiv.org/abs/2406.18518" },
              split: "BFCL eval used externally; HF gated",
              headline: "xLAM-1b-fc-r ranks #3 on BFCL; xLAM-7b-fc-r #25 — beating models 10× larger.",
              size: "60,000 examples / 3,673 verified APIs / 21 categories",
              license: "Gated (cite APIGen); license not visible without auth",
              usage: "training",
              usage_label: "LoRA (xLAM-*-fc-r trained with LoRA)",
              notes: "3-stage quality verification (format → execution → semantic). Highest-quality verified function-calling corpus.",
              sources: ["r1", "r2"]
            },
            {
              name: "Berkeley Function Calling Leaderboard (BFCL)",
              target: "Function calling eval",
              links: [
                { label: "HF", url: "https://huggingface.co/datasets/gorilla-llm/Berkeley-Function-Calling-Leaderboard" },
                { label: "Leaderboard", url: "https://gorilla.cs.berkeley.edu/leaderboard.html" }
              ],
              paper: { label: "arXiv:2305.15334", url: "https://arxiv.org/abs/2305.15334" },
              split: "Multiple JSON category files; live leaderboard",
              headline: "AST/function-call correctness; current headline varies (live).",
              size: "Varies by V1/V2/V3 releases",
              license: "Apache-2.0 (HF card)",
              usage: "eval",
              usage_label: "Primarily eval (can be used for fine-tuning)",
              notes: "Industry-standard live function-calling eval.",
              sources: ["r2"]
            },
            {
              name: "Gorilla APIBench",
              target: "API invocation / retrieval-augmented tool use",
              links: [{ label: "GitHub", url: "https://github.com/ShishirPatil/gorilla" }],
              paper: { label: "arXiv:2305.15334", url: "https://arxiv.org/abs/2305.15334" },
              split: "HF/TorchHub/TensorHub test splits; eval code released",
              headline: "Gorilla surpasses GPT-4 on AST-match API accuracy; significantly reduces hallucination.",
              size: "~11,000 instruction–API pairs / 1,600+ API definitions",
              license: "Apache-2.0",
              usage: "training",
              usage_label: "LoRA-compatible (LLaMA-7B fine-tuned RAT)",
              notes: "RAG-aware training (RAT) is unique; model learns to use the retriever.",
              sources: ["r1", "r2"]
            },
            {
              name: "APIGen",
              target: "Generated verifiable function-calling data",
              links: [{ label: "Project", url: "https://apigen-pipeline.github.io" }],
              paper: { label: "arXiv:2406.18518", url: "https://huggingface.co/papers/2406.18518" },
              split: "Generated train/eval pipeline; exact hosted split not verified",
              headline: "No verified numeric headline result extracted.",
              size: "Dataset/pipeline size/license not verified",
              license: "Not verified",
              usage: "training",
              usage_label: "Data-generation / FFT pipeline",
              notes: "Underlying generation pipeline for xLAM-60k.",
              sources: ["r2"]
            },
            {
              name: "ToolACE",
              target: "Tool calling SFT",
              links: [
                { label: "HF", url: "https://huggingface.co/Team-ACE" },
                { label: "GitHub", url: "https://github.com/Team-ACE/ToolACE" }
              ],
              paper: { label: "arXiv:2409.00920", url: "https://arxiv.org/abs/2409.00920" },
              split: "BFCL eval used externally",
              headline: "ToolACE-8B SOTA on BFCL among 8B models; comparable to GPT-4 on function calling.",
              size: "26,507 APIs synthesized; partial public release",
              license: "See HF org",
              usage: "training",
              usage_label: "LoRA in ablation (SFT+LoRA)",
              notes: "Self-evolution data pipeline. Partial public release.",
              sources: ["r1"]
            },
            {
              name: "API-Bank",
              target: "Multi-level API use eval",
              links: [
                { label: "HF", url: "https://huggingface.co/datasets/liyucheng/api-bank" },
                { label: "GitHub", url: "https://github.com/AlibabaResearch/DAMO-ConvAI/tree/main/api-bank" }
              ],
              paper: { label: "arXiv:2304.08244", url: "https://arxiv.org/abs/2304.08244" },
              split: "Multi-level eval (L1/L2/L3)",
              headline: "GPT-4 excels in planning; Lynx (7B Alpaca SFT) shows measurable API-call accuracy gains.",
              size: "2,138 APIs / 1,888 dialogues / 4,149 API calls",
              license: "License unconfirmed (Alibaba)",
              usage: "training",
              usage_label: "SFT (Alpaca-based; LoRA-compatible)",
              notes: "Hierarchical 3-level evaluation (call/retrieve/plan).",
              sources: ["r1"]
            },
            {
              name: "NexusRaven V2",
              target: "Nested/composite function calling",
              links: [
                { label: "HF", url: "https://huggingface.co/Nexusflow/NexusRaven-V2-13B" },
                { label: "GitHub", url: "https://github.com/nexusflowai/NexusRaven-V2" }
              ],
              paper: { label: "Nexusflow blog", url: "https://nexusflow.ai/blogs/ravenv2" },
              split: "8 domain eval sets (Apache 2.0)",
              headline: "Surpasses GPT-4 by up to 7% on nested/composite function calling (zero-shot).",
              size: "8 public eval datasets (NVDLibrary, VirusTotal, OTX, etc.)",
              license: "Apache-2.0 (eval data)",
              usage: "eval",
              usage_label: "FFT from CodeLlama-13B; training data not fully public",
              notes: "Commercially clean (no GPT-4 distillation).",
              sources: ["r1"]
            }
          ]
        },
        {
          id: "agent-mcp",
          title: "MCP (Model Context Protocol) Tool Use",
          entries: [
            {
              name: "MCP-Universe",
              target: "Real MCP server tool use",
              links: [
                { label: "GitHub", url: "https://github.com/SalesforceAIResearch/MCP-Universe" },
                { label: "Project", url: "https://mcp-universe.github.io/" }
              ],
              paper: { label: "arXiv:2508.14704", url: "https://arxiv.org/abs/2508.14704" },
              split: "Benchmark configs in repo; supports MCPMark tasks",
              headline: "GPT-5 43.72% · Grok-4 33.33% · Claude-4.0-Sonnet 29.44% success.",
              size: "6 domains / 11 MCP servers / 231 tasks",
              license: "License not verified",
              usage: "eval",
              usage_label: "Eval framework; no LoRA/PEFT",
              notes: "Strongest current MCP benchmark.",
              sources: ["r2"]
            },
            {
              name: "MCPMark (via MCP-Universe)",
              target: "MCP task benchmark",
              links: [{ label: "GitHub", url: "https://github.com/SalesforceAIResearch/MCP-Universe/tree/main/mcpuniverse/benchmark/configs/mcpmark" }],
              paper: { label: "MCP-Universe paper", url: "https://arxiv.org/abs/2508.14704" },
              split: "MCPMark configs in repo",
              headline: "README points to evaluation-score alignment; exact headline not verified.",
              size: "Size/license not independently verified",
              license: "Not verified",
              usage: "eval",
              usage_label: "Eval-only",
              notes: "Specific MCP benchmark configuration.",
              sources: ["r2"]
            },
            {
              name: "BFCL V4 Agentic",
              target: "Function calling with agentic settings (MCP-like proxy)",
              links: [
                { label: "GitHub", url: "https://github.com/ShishirPatil/gorilla" },
                { label: "Leaderboard", url: "https://gorilla.cs.berkeley.edu/leaderboard.html" }
              ],
              paper: { label: "BFCL blog (HF card)", url: "https://gorilla.cs.berkeley.edu/leaderboard.html" },
              split: "BFCL dataset / leaderboard",
              headline: "Live leaderboard; current headline varies.",
              size: "Apache-2.0 (HF card)",
              license: "Apache-2.0",
              usage: "eval",
              usage_label: "Eval-only",
              notes: "Use as proxy for MCP-like multi-step function calling.",
              sources: ["r2"]
            },
            {
              name: "StableToolBench",
              target: "Stable tool-use eval (MCP routing proxy)",
              links: [
                { label: "GitHub", url: "https://github.com/zhicheng-eng/StableToolBench" }
              ],
              paper: { label: "arXiv:2403.07714", url: "https://arxiv.org/pdf/2403.07714.pdf" },
              split: "Yes (per repo)",
              headline: "Pass Rate / Win Rate; exact headline not verified.",
              size: "Proxies ToolBench (126K / 469K calls)",
              license: "Apache-2.0",
              usage: "training",
              usage_label: "ToolBench has LoRA support",
              notes: "Stabilized fork of ToolBench addressing API churn.",
              sources: ["r2"]
            },
            {
              name: "MCP-AgentBench",
              target: "MCP-mediated tool tasks",
              links: [{ label: "arXiv", url: "https://arxiv.org/abs/2509.09734" }],
              paper: { label: "arXiv:2509.09734", url: "https://arxiv.org/abs/2509.09734" },
              split: "Real-world MCP-mediated tool tasks",
              headline: "First dedicated MCP-mediated evaluation; specific scores not confirmed.",
              size: "Not confirmed",
              license: "License unconfirmed",
              usage: "eval",
              usage_label: "Eval only",
              notes: "AAAI 2025/2026.",
              sources: ["r1"]
            },
            {
              name: "MCP-RADAR",
              target: "Multi-server MCP eval",
              links: [{ label: "arXiv", url: "https://arxiv.org/abs/2505.16700" }],
              paper: { label: "arXiv:2505.16700", url: "https://arxiv.org/abs/2505.16700" },
              split: "Multi-server eval",
              headline: "Not confirmed in public sources.",
              size: "Not confirmed",
              license: "License unconfirmed",
              usage: "eval",
              usage_label: "Eval only",
              notes: "May contain training data; needs paper inspection.",
              sources: ["r1"]
            },
            {
              name: "LiveMCPBench",
              target: "Dynamic MCP eval",
              links: [{ label: "arXiv", url: "https://arxiv.org/abs/2508.01780" }],
              paper: { label: "arXiv:2508.01780", url: "https://arxiv.org/abs/2508.01780" },
              split: "Live/dynamic eval",
              headline: "Not confirmed in public sources.",
              size: "Not confirmed",
              license: "License unconfirmed",
              usage: "eval",
              usage_label: "Eval only",
              notes: "Dynamic benchmark designed to prevent overfitting.",
              sources: ["r1"]
            }
          ]
        },
        {
          id: "agent-skill",
          title: "Skill Extraction / Decomposition / Planning",
          entries: [
            {
              name: "TaskBench",
              target: "Task decomposition eval",
              links: [
                { label: "HF", url: "https://huggingface.co/datasets/microsoft/TaskBench" },
                { label: "GitHub", url: "https://github.com/microsoft/JARVIS/tree/main/taskbench" }
              ],
              paper: { label: "arXiv:2311.18760", url: "https://arxiv.org/abs/2311.18760" },
              split: "NeurIPS 2024 D&B eval",
              headline: "GPT-4 leads 17 evaluated LLMs on decomposition + tool invocation + param prediction.",
              size: "10K–100K samples / HuggingFace Tools + Multimedia + Daily Life domains",
              license: "MIT",
              usage: "eval",
              usage_label: "Eval (17 LLMs incl. LoRA-tuned open models)",
              notes: "Best existing benchmark for task decomposition. MIT enables training use.",
              sources: ["r1"]
            },
            {
              name: "AgentInstruct / AgentTuning",
              target: "Task decomposition / agent trajectories",
              links: [
                { label: "HF", url: "https://huggingface.co/datasets/zai-org/AgentInstruct" },
                { label: "GitHub", url: "https://github.com/THUDM/AgentTuning" }
              ],
              paper: { label: "arXiv:2310.12823", url: "https://arxiv.org/abs/2310.12823" },
              split: "Splits by task: os, db, alfworld, webshop, kg, mind2web",
              headline: "AgentLM models trained on AgentInstruct + ShareGPT; benchmark headline not extracted.",
              size: "1,866 filtered trajectories / six tasks",
              license: "License not in retrieved card",
              usage: "training",
              usage_label: "FFT/mixed training",
              notes: "Original AgentTuning trajectories.",
              sources: ["r2"]
            },
            {
              name: "Orca AgentInstruct 1M",
              target: "Synthetic instruction generation via agentic flows",
              links: [{ label: "HF", url: "https://huggingface.co/datasets/microsoft/orca-agentinstruct-1M-v1" }],
              paper: { label: "arXiv:2407.03502", url: "https://arxiv.org/abs/2407.03502" },
              split: "Many capability splits",
              headline: "Orca-3 (Mistral-7B SFT): +40% AGIEval, +19% MMLU, +54% GSM8K, +38% BBH, +45% AlpacaEval.",
              size: "~1,050,000 examples (1M public subset of ~25M generated)",
              license: "CDLA-Permissive-2.0",
              usage: "training",
              usage_label: "FFT/SFT (LoRA-compatible pipeline)",
              notes: "Massive scale synthetic instruction data with 17+ skill types.",
              sources: ["r1", "r2"]
            },
            {
              name: "WizardLM Evol-Instruct",
              target: "Evolved complex instructions",
              links: [
                { label: "HF", url: "https://huggingface.co/datasets/WizardLMTeam/WizardLM_evol_instruct_70k" },
                { label: "GitHub", url: "https://github.com/nlpxucan/WizardLM" }
              ],
              paper: { label: "arXiv:2304.12244", url: "https://arxiv.org/abs/2304.12244" },
              split: "ICLR 2024 test set",
              headline: "WizardLM-7B outperforms ChatGPT on 60% of complex instruction test set.",
              size: "70,000 evolved instructions (V1)",
              license: "Academic only",
              usage: "training",
              usage_label: "LoRA (LLaMA SFT widely reproduced)",
              notes: "Non-commercial restriction — flag for production use.",
              sources: ["r1"]
            },
            {
              name: "Mind2Web",
              target: "Web action decomposition / action prediction",
              links: [
                { label: "GitHub", url: "https://github.com/OSU-NLP-Group/Mind2Web" },
                { label: "HF", url: "https://huggingface.co/datasets/osunlp/Mind2Web" }
              ],
              paper: { label: "arXiv:2306.06070", url: "https://arxiv.org/abs/2306.06070" },
              split: "Train + test_task / test_website / test_domain (test zip password protected)",
              headline: "Tuned DeBERTa candidate-generation Recall@50 ~85%; action prediction uses macro accuracy.",
              size: "1,009 train · 252 cross-task / 177 cross-website / 912 cross-domain test",
              license: "License not verified",
              usage: "training",
              usage_label: "FFT for DeBERTa/T5; eval benchmark",
              notes: "Strong web-action decomposition source.",
              sources: ["r2"]
            },
            {
              name: "WorkArena / WorkArena++",
              target: "Compositional planning for knowledge work",
              links: [{ label: "GitHub", url: "https://github.com/ServiceNow/WorkArena" }],
              paper: { label: "arXiv:2403.07718", url: "https://arxiv.org/abs/2403.07718" },
              split: "BrowserGym tasks; gated ServiceNow instances",
              headline: "Unified BrowserGym leaderboard; exact headline not verified.",
              size: "L1: 19,912 instances / 33 tasks · ++: 682 compositional tasks",
              license: "License not verified",
              usage: "eval",
              usage_label: "Eval (synthetic task gen possible)",
              notes: "Realistic enterprise-style decomposition tasks.",
              sources: ["r2"]
            },
            {
              name: "WebArena",
              target: "Web navigation / multi-step task completion",
              links: [{ label: "GitHub", url: "https://github.com/web-arena-x/webarena" }],
              paper: { label: "arXiv:2307.13854", url: "https://arxiv.org/abs/2307.13854" },
              split: "812 tasks across 5 web environments",
              headline: "Best GPT-4 agent 14.41% task success vs human 78.24%.",
              size: "812 test tasks / 5 web environments",
              license: "MIT",
              usage: "training",
              usage_label: "Eval; trajectories for downstream LoRA",
              notes: "Best eval for web-based agentic decomposition.",
              sources: ["r1", "r2"]
            },
            {
              name: "AgentBench",
              target: "Multi-environment agentic eval",
              links: [
                { label: "HF", url: "https://huggingface.co/datasets/THUDM/AgentBench" },
                { label: "GitHub", url: "https://github.com/THUDM/AgentBench" }
              ],
              paper: { label: "arXiv:2308.03688", url: "https://arxiv.org/abs/2308.03688" },
              split: "8 environments, hundreds of tasks",
              headline: "GPT-4 overall 4.82 vs GPT-3.5 3.49 across 8 environments.",
              size: "8 environments (OS, DB, web, household, KG, etc.)",
              license: "Apache 2.0",
              usage: "eval",
              usage_label: "Eval; SFT on GPT-4 data improves OSS",
              notes: "Broadest multi-environment agentic eval.",
              sources: ["r1"]
            }
          ]
        },
        {
          id: "agent-multi",
          title: "Multi-turn Tool Reliability",
          entries: [
            {
              name: "tau-bench",
              target: "Tool–agent–user interaction",
              links: [{ label: "GitHub", url: "https://github.com/sierra-research/tau-bench" }],
              paper: { label: "arXiv:2406.12045", url: "https://huggingface.co/papers/2406.12045" },
              split: "Airline / retail tasks (repo warns tasks are outdated)",
              headline: "Claude-3.5-Sonnet-20241022 Pass^1 0.460 (airline) / 0.692 (retail). GPT-4o <50% Pass^1, <25% Pass^8 on retail — severe reliability failure.",
              size: "Retail (115 tasks) + Airline domain",
              license: "Not verified",
              usage: "eval",
              usage_label: "Eval-only",
              notes: "pass^k metric reveals reliability collapse under repetition.",
              sources: ["r1", "r2"]
            },
            {
              name: "tau2 / tau3-bench",
              target: "Conversational agents with tools, knowledge, voice",
              links: [{ label: "GitHub", url: "https://github.com/sierra-research/tau2-bench" }],
              paper: { label: "arXiv:2506.07982", url: "https://arxiv.org/abs/2506.07982" },
              split: "Base task split; train/test splits documented",
              headline: "Updated leaderboard at taubench.com; exact headline not extracted.",
              size: "Airline / retail / banking / knowledge domains",
              license: "Not verified",
              usage: "eval",
              usage_label: "Eval-only",
              notes: "Successor to tau-bench. Multi-modal extension in tau3.",
              sources: ["r2"]
            },
            {
              name: "MINT",
              target: "Multi-turn interactive evaluation",
              links: [{ label: "GitHub", url: "https://github.com/xingyaoww/mint-bench" }],
              paper: { label: "arXiv:2309.10691", url: "https://arxiv.org/abs/2309.10691" },
              split: "8 repurposed task datasets",
              headline: "+1–8% absolute per tool-use turn; +2–17% with NL feedback.",
              size: "8 task datasets / hundreds of instances",
              license: "Apache 2.0",
              usage: "eval",
              usage_label: "Eval; Apache-2.0 enables training use",
              notes: "Single-turn performance does not predict multi-turn — unique finding.",
              sources: ["r1"]
            },
            {
              name: "OSWorld",
              target: "Multi-OS computer use",
              links: [
                { label: "HF", url: "https://huggingface.co/datasets/xlangai/osworld" },
                { label: "GitHub", url: "https://github.com/xlang-ai/OSWorld" }
              ],
              paper: { label: "arXiv:2404.07972", url: "https://arxiv.org/abs/2404.07972" },
              split: "369 tasks (multi-OS)",
              headline: "GPT-4V 12.24% success vs human 72.36% — ~60pp gap.",
              size: "369 tasks / Ubuntu, Windows, macOS",
              license: "MIT",
              usage: "eval",
              usage_label: "Eval; trajectory collection for GUI-agent LoRA",
              notes: "Only multi-OS computer-use benchmark.",
              sources: ["r1"]
            }
          ]
        }
      ]
    }
  ],

  gaps: [
    {
      area: "SQL query generation",
      coverage: "strong",
      summary: "Spider 1.0 + BIRD for training; Spider 2.0 for hard eval; SEDE for real-world noise."
    },
    {
      area: "Answerability detection",
      coverage: "thin",
      summary: "Critical gap. No large-scale, openly-licensed training corpus exists. Best path: combine TriageSQL + EHRSQL + AMBROSIA + PRACTIQ and synthetically augment."
    },
    {
      area: "Query correction / repair",
      coverage: "strong",
      summary: "BIRD-CRITIC is the strongest current benchmark; SEDE provides real-world under-specified queries; DR.Spider perturbations augment training data."
    },
    {
      area: "Vulnerability detection",
      coverage: "strong",
      summary: "BigVul, Devign, DiverseVul, MegaVul, PrimeVul cover C/C++ thoroughly. Gap: Python/Go/Rust/YAML/config-level vulnerabilities."
    },
    {
      area: "Patch generation / remediation",
      coverage: "strong",
      summary: "SWE-bench ecosystem and VulRepair are strong. Gap: vulnerability-specific patch generation at scale (VJBench is tiny at 42 examples)."
    },
    {
      area: "TTP mapping",
      coverage: "thin",
      summary: "MITRE TTP Mapping + TIE + TRAM + AttacKG are the anchors but most use classic ML/SecBERT, not LoRA. TTPXHunter is the largest sentence-level corpus — verify license."
    },
    {
      area: "Function / tool calling",
      coverage: "strong",
      summary: "xLAM-60k, ToolBench, Gorilla, ToolACE, BFCL all strong. Main risk: API churn over time (RapidAPI-based sets go stale)."
    },
    {
      area: "MCP tool use",
      coverage: "thin",
      summary: "MCP-Universe is the standout direct benchmark, but the ecosystem is young and all resources are eval-only. For training today: xLAM-60k + ToolBench/StableToolBench with MCP-format wrappers."
    },
    {
      area: "Skill extraction / decomposition",
      coverage: "moderate",
      summary: "TaskBench, AgentInstruct, Orca AgentInstruct 1M, Mind2Web, WorkArena++, WebArena trajectories. No single canonical decomposition-specific corpus."
    },
    {
      area: "Multi-turn tool reliability",
      coverage: "thin",
      summary: "Eval coverage is good (MINT, tau-bench, tau2/3). Training coverage is nearly zero — no public trajectory training set with reliability labels."
    }
  ]
};

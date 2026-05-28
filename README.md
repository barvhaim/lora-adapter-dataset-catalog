# LoRA Adapter Dataset Catalog

Static catalog of training and evaluation datasets for LoRA adapters across:

- **Relational DB interaction** — text-to-SQL, answerability, query repair
- **Vulnerability management** — detection, patch generation, TTP mapping
- **Agentic** — function/tool calling, MCP, decomposition, multi-turn reliability

Live site: https://barvhaim.github.io/lora-adapter-dataset-catalog/

## Files

| File | Purpose |
| --- | --- |
| `index.html` | The catalog page. Self-contained, no build step. |
| `data.js` | Catalog data (`window.CATALOG`). Edit this to add/update entries. |
| `build_pdf.py` | Optional: regenerates a PDF from a local `research.md` (source kept private). |

## Local preview

```sh
uv run python -m http.server 8000
# open http://localhost:8000
```

## Editing

Add a dataset by appending an entry to the appropriate `groups[].entries` array in `data.js`. Schema:

```js
{
  name: "Dataset name",
  target: "Short one-line target",
  links: [{ label: "GitHub", url: "https://..." }],
  paper: { label: "arXiv:XXXX.XXXXX", url: "https://..." },
  split: "Train/Dev/Test description",
  headline: "Best published result with attribution",
  size: "Counts and units",
  license: "License or 'License unconfirmed'",
  usage: "training" | "eval",
  usage_label: "Free-form usage label",
  notes: "One-sentence editorial note",
  sources: ["r1", "r2"]   // which source(s) the entry is drawn from
}
```

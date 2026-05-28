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
| `data.js` | Catalog data (`window.CATALOG`). Single source of truth. |
| `validate.py` | Validates and enriches `data.js` against the Hugging Face Hub. |

## Local preview

```sh
uv run python -m http.server 8000
# open http://localhost:8000
```

## Validating the catalog

`validate.py` enriches `data.js` in place by:

- searching Hugging Face Hub for each entry and storing a verified `hf_id` when confidence is high;
- HEAD-checking every link;
- diffing the catalog's stated metadata against the HF dataset card.

It does not download dataset contents.

```sh
uv run python validate.py
```

Outputs:

- `data.js` — enriched in place; each entry gets a `validation` block.
- `data.js.bak` — backup of the previous version.
- `validation_report.json` — per-entry details and a summary (matched / unmatched / dead links / metadata diffs).

The HTML rendering automatically picks up the new fields: a 🤗 HF chip when an entry resolves on the Hub, a green `✓ <date>` badge per entry, and strikethrough on links that returned an error.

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
  notes: "One-sentence editorial note"
}
```

Re-run `validate.py` after edits to refresh the per-entry `validation` block.

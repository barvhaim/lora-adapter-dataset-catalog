// Test fixture — 3 entries covering match / no-match / ambiguous cases.

window.CATALOG = {
  meta: {
    title: "Test Catalog",
    subtitle: "Fixture",
    updated: "2026-05-28"
  },

  domains: [
    {
      id: "test",
      title: "Test Domain",
      blurb: "Fixture entries.",
      groups: [
        {
          id: "test-group",
          title: "Test Group",
          entries: [
            {
              name: "Spider 1.0",
              target: "Relational DB · text-to-SQL",
              links: [
                { label: "GitHub", url: "https://github.com/taoyds/spider" }
              ],
              paper: { label: "arXiv:1809.08887", url: "https://arxiv.org/abs/1809.08887" },
              split: "Train/Dev/Test",
              headline: "Canonical text-to-SQL benchmark.",
              size: "10,181 questions",
              license: "CC BY-SA 4.0",
              usage: "training",
              usage_label: "LoRA & FFT",
              notes: "Clear match — should resolve to xlangai/spider on HF."
            },
            {
              name: "Definitely Nonexistent Dataset XYZQ",
              target: "Test · no match",
              links: [
                { label: "Project", url: "https://example.invalid/no-such-dataset" }
              ],
              paper: { label: "arXiv:0000.00000", url: "https://arxiv.org/abs/0000.00000" },
              split: "—",
              headline: "Should not match anything on HF.",
              size: "—",
              license: "—",
              usage: "training",
              usage_label: "LoRA",
              notes: "No-match case for testing null hf_id path."
            },
            {
              name: "MIMIC family",
              target: "Test · ambiguous",
              links: [
                { label: "Project", url: "https://physionet.org/content/mimiciv/" }
              ],
              paper: { label: "arXiv:2202.04347", url: "https://arxiv.org/abs/2202.04347" },
              split: "varies",
              headline: "Family of related datasets, no single HF entry.",
              size: "—",
              license: "PhysioNet Credentialed Health Data License",
              usage: "training",
              usage_label: "LoRA",
              notes: "Ambiguous — should produce hf_candidates but hf_id null."
            }
          ]
        }
      ]
    }
  ],

  gaps: [
    { area: "Test gap", coverage: "thin", summary: "Synthetic gap for fixture coverage." }
  ]
};

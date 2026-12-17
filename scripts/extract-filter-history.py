"""Extract historical quantities from the original XLSX into a PRIVATE JSON file.
Usage: python scripts/extract-filter-history.py input.xlsx /private/location/history.json
Requires openpyxl. Never commit the generated file.
"""
import json
import sys
from pathlib import Path
from openpyxl import load_workbook

source, output = sys.argv[1:]
rows = iter(load_workbook(source, read_only=True, data_only=True).active.values)
assert tuple(next(rows)) == ("Rank", "Cod Catálogo", "Descripción", "Cant. vendida")
history = [{"sku": sku, "historical_rank": rank, "historical_units": units}
           for rank, sku, _, units in rows]
assert len({r["sku"] for r in history}) == len(history) == 873
assert all(isinstance(r["historical_units"], int) and r["historical_units"] >= 0 for r in history)
Path(output).write_text(json.dumps(history, ensure_ascii=False), encoding="utf-8")

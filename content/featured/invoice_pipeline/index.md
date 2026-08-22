---
date: '1'
title: 'Invoice Recovery Pipeline'
cover: './invoice-pipeline-architecture.png'
github: 'https://github.com/Bee0933/Invoice-Pipeline'
external: '#'
tech:
  - Python
  - Claude API
  - Dagster
  - DuckDB
  - Tesseract OCR
  - Pydantic
  - Streamlit
  - Google Cloud Storage
  - pytest
cta: 'https://github.com/Bee0933/Invoice-Pipeline'
---

A document pipeline that reads supplier invoices and finds the money a business is owed back. Each invoice is read twice, once by fixed rules and once by Claude, and only figures both readers agree on are trusted. The rest go to a person. <br>

Figures land in DuckDB and are checked against contracts and past payments to catch duplicate billing, arithmetic errors and overcharges, orchestrated with Dagster and served through Streamlit.

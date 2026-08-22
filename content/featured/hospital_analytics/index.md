---
date: '3'
title: 'Synthea Hospital Analytics'
cover: './sythea-hospital.png'
github: 'https://github.com/Bee0933/synthea-hospital-analytics'
external: '#'
tech:
  - Python
  - sql
  - dbt
  - BigQuery
  - Google Cloud Platform
  - Cloud Run
  - Cloud Scheduler
  - Terraform
  - Docker
  - Grafana
  - GitHub Actions
cta: 'https://github.com/Bee0933/synthea-hospital-analytics'
---

A GCP data pipeline built on synthetic patient data, modelling three clinical business processes end-to-end, patient encounters, clinical procedures, and pharmacy dispensing.

The pipeline runs daily, loads raw data into BigQuery, transforms it into a Kimball dimensional model with dbt, and surfaces results in Grafana dashboards.

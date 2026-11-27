# Hardware Labs

Hands-on software for understanding, monitoring and troubleshooting computer and data-centre hardware.

## Project 01 — RackSentry

A lightweight Python system inventory and health snapshot tool. It collects CPU, memory, storage and platform information, highlights configurable warning thresholds and exports a timestamped JSON report.

### What it demonstrates
- Reading operating-system and hardware metrics
- CPU, RAM and disk monitoring
- Threshold-based health checks
- Structured JSON reporting
- Dependency isolation and graceful error handling
- Unit testing

### Requirements
- Python 3.10+
- psutil (listed in `requirements.txt`)

### Run
```bash
python -m venv .venv
# Windows: .venv\Scripts\activate
# Linux: source .venv/bin/activate
pip install -r requirements.txt
python -m racksentry
python -m racksentry --json health-report.json
```

Run tests:
```bash
python -m unittest discover -s tests -v
```

The tool reports metrics exposed by the operating system. Some temperatures, SMART disk details and hardware sensors may not be available on every machine or may require elevated permissions. It does not change system settings.

## Roadmap
- [x] CPU, memory and storage snapshot
- [x] Configurable health thresholds
- [x] JSON report export
- [ ] Temperature and sensor support where available
- [ ] Historical metrics and graphs
- [ ] Server inventory and rack mapping
- [ ] RAID and data-centre power simulators

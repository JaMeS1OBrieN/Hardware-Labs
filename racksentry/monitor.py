"""Collect a read-only hardware and operating-system health snapshot."""
from __future__ import annotations

import platform
import shutil
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

import psutil


def _bytes_gib(value: int) -> float:
    return round(value / (1024 ** 3), 2)


def collect_snapshot() -> dict[str, Any]:
    memory = psutil.virtual_memory()
    root = Path.cwd().anchor or "/"
    disk = psutil.disk_usage(root)
    cpu_percent = psutil.cpu_percent(interval=0.5)
    cpu_freq = psutil.cpu_freq()
    try:
        temperatures = psutil.sensors_temperatures(fahrenheit=False) or {}
    except (AttributeError, OSError):
        temperatures = {}
    sensor_data = {}
    for name, entries in temperatures.items():
        sensor_data[name] = [
            {"label": entry.label or "sensor", "current_c": entry.current,
             "high_c": entry.high, "critical_c": entry.critical}
            for entry in entries
        ]
    return {
        "collected_at": datetime.now(timezone.utc).isoformat(),
        "system": {
            "hostname": platform.node(),
            "operating_system": platform.system(),
            "os_release": platform.release(),
            "architecture": platform.machine(),
            "processor": platform.processor() or "Not reported by operating system",
            "logical_cpu_count": psutil.cpu_count(logical=True),
            "physical_cpu_count": psutil.cpu_count(logical=False),
            "cpu_frequency_mhz": round(cpu_freq.current, 2) if cpu_freq else None,
        },
        "cpu": {"utilisation_percent": cpu_percent},
        "memory": {
            "total_gib": _bytes_gib(memory.total),
            "available_gib": _bytes_gib(memory.available),
            "used_percent": memory.percent,
        },
        "storage": {
            "path": root,
            "total_gib": _bytes_gib(disk.total),
            "free_gib": _bytes_gib(disk.free),
            "used_percent": disk.percent,
        },
        "temperatures": sensor_data,
    }


def assess_health(snapshot: dict[str, Any], cpu_warning: float = 85.0,
                  memory_warning: float = 85.0, disk_warning: float = 90.0) -> list[dict[str, str]]:
    for threshold in (cpu_warning, memory_warning, disk_warning):
        if not 1 <= threshold <= 100:
            raise ValueError("Health thresholds must be between 1 and 100 percent")
    checks = [
        ("CPU", snapshot["cpu"]["utilisation_percent"], cpu_warning),
        ("Memory", snapshot["memory"]["used_percent"], memory_warning),
        ("Storage", snapshot["storage"]["used_percent"], disk_warning),
    ]
    alerts = []
    for component, value, threshold in checks:
        if value >= threshold:
            alerts.append({"severity": "WARNING", "component": component,
                           "message": f"{component} usage is {value:.1f}% (threshold {threshold:.1f}%)."})
    return alerts


def build_report(snapshot: dict[str, Any], alerts: list[dict[str, str]]) -> dict[str, Any]:
    return {"application": "RackSentry", "version": "0.1.0", "snapshot": snapshot,
            "health": {"status": "WARNING" if alerts else "OK", "alerts": alerts}}

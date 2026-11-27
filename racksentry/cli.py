"""Command-line interface for RackSentry."""
import argparse
import json
from pathlib import Path
from .monitor import assess_health, build_report, collect_snapshot

def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(description="Collect a read-only system hardware health snapshot.")
    parser.add_argument("--json", metavar="FILE", help="Save full report as JSON")
    parser.add_argument("--cpu-warning", type=float, default=85.0, help="CPU warning threshold percent")
    parser.add_argument("--memory-warning", type=float, default=85.0, help="Memory warning threshold percent")
    parser.add_argument("--disk-warning", type=float, default=90.0, help="Storage warning threshold percent")
    return parser

def main(argv: list[str] | None = None) -> int:
    args = build_parser().parse_args(argv)
    try:
        snapshot = collect_snapshot()
        alerts = assess_health(snapshot, args.cpu_warning, args.memory_warning, args.disk_warning)
    except (ValueError, OSError) as exc:
        print(f"Unable to collect health report: {exc}")
        return 1
    report = build_report(snapshot, alerts)
    system = snapshot["system"]
    print(f"RackSentry — {system['hostname']}")
    print(f"{system['operating_system']} {system['os_release']} | {system['architecture']}")
    print(f"CPU: {snapshot['cpu']['utilisation_percent']:.1f}%")
    print(f"Memory: {snapshot['memory']['used_percent']:.1f}% used of {snapshot['memory']['total_gib']:.2f} GiB")
    print(f"Storage ({snapshot['storage']['path']}): {snapshot['storage']['used_percent']:.1f}% used")
    if snapshot["temperatures"]:
        for group, sensors in snapshot["temperatures"].items():
            for sensor in sensors:
                current = sensor["current_c"]
                print(f"Temperature {group}/{sensor['label']}: {current if current is not None else 'n/a'} °C")
    else:
        print("Temperatures: not exposed by this operating system / hardware")
    print(f"Health: {report['health']['status']}")
    for alert in alerts:
        print(f"[{alert['severity']}] {alert['message']}")
    if args.json:
        destination = Path(args.json)
        destination.write_text(json.dumps(report, indent=2), encoding="utf-8")
        print(f"\nJSON report saved to {destination}")
    return 0

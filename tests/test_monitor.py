import unittest
from racksentry.monitor import assess_health, build_report

class HealthAssessmentTests(unittest.TestCase):
    def setUp(self):
        self.snapshot = {
            "cpu": {"utilisation_percent": 92.0},
            "memory": {"used_percent": 70.0},
            "storage": {"used_percent": 95.0},
        }
    def test_warns_on_cpu_and_storage(self):
        alerts = assess_health(self.snapshot)
        self.assertEqual([a["component"] for a in alerts], ["CPU", "Storage"])
    def test_no_alert_below_threshold(self):
        snapshot = {"cpu": {"utilisation_percent": 20}, "memory": {"used_percent": 30}, "storage": {"used_percent": 40}}
        self.assertEqual(assess_health(snapshot), [])
    def test_rejects_invalid_threshold(self):
        with self.assertRaises(ValueError):
            assess_health(self.snapshot, cpu_warning=101)
    def test_report_status(self):
        report = build_report(self.snapshot, assess_health(self.snapshot))
        self.assertEqual(report["health"]["status"], "WARNING")

if __name__ == "__main__":
    unittest.main()

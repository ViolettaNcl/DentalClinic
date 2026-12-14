"""Regression tests for the SQL Lab evidence gate; no real database or network."""
import importlib.util
import json
from pathlib import Path
import tempfile
import unittest

SCRIPT = Path(__file__).resolve().parents[2] / "scripts" / "validate-sql-lab-artifacts.py"
SPEC = importlib.util.spec_from_file_location("sql_evidence", SCRIPT)
MODULE = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(MODULE)
SHA = "a" * 40
DIGEST = "sha256:" + "b" * 64
IMAGE = "mcr.microsoft.com/mssql/server:2022-test@" + DIGEST
CANONICAL = "mcr.microsoft.com/mssql/server@" + DIGEST


class SqlLabArtifactTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.root = Path(self.temp.name)
        self.trx = self.root / "sql-lab.trx"
        self.trx.write_text('<TestRun xmlns="http://microsoft.com/schemas/VisualStudio/TeamTest/2010">'
                            '<ResultSummary><Counters total="11" executed="11" passed="11" failed="0" '
                            'error="0" timeout="0" aborted="0" notExecuted="0"/></ResultSummary></TestRun>')
        self.write("sql-lab-pull.json", {"schemaVersion": 1, "attempts": 2, "status": "verified", "expectedDigest": DIGEST})
        self.write("sql-lab-image.json", [CANONICAL])
        (self.root / "sql-lab-version.txt").write_text("16.0.4225.2\n")
        self.write("sql-lab-benchmark.json", {"schemaVersion": 1, "completed": True, "checkoutRevision": SHA})
        self.write("sql-lab-summary.json", {
            "schemaVersion": 1, "checkoutRevision": SHA, "sqlServerVersion": "16.0.4225.2", "imageDigests": [CANONICAL],
            "measuredRequests": 360, "warmups": 60, "routes": [self.row(route, 90) for route in sorted(MODULE.ROUTES)],
            "httpRequests": 36, "httpStatuses": {"200": 24, "403": 12}})
        self.write("sql-lab-concurrent.json", {
            "schemaVersion": 1, "checkoutRevision": SHA, "completed": True, "levels": [1, 4, 8], "options": {"samples": 40},
            "warmup": [{"route": route, "outcome": "ok", "status": 200} for route in sorted(MODULE.ROUTES)],
            "results": [{**self.row(route, 40), "concurrency": level, "peakInFlight": level,
                         "successfulRequestsPerSecond": 123.4}
                        for route in sorted(MODULE.ROUTES) for level in sorted(MODULE.LEVELS)]})
        self.write("sql-lab-http.json", {"passed": True, "steps": [{"status": 200}] * 24 + [{"status": 403}] * 12})
        self.write("sql-lab-browser.json", {"schemaVersion": 1, "status": "passed", "total": 2, "passed": 2, "tests": [
            {"title": "real patient and admin browser journey on SQL Server", "status": "passed", "steps": [{"passed": True}] * 8},
            {"title": "cookie-only contact form, keyboard cancellation and owner isolation", "status": "passed", "steps": []}]})

    @staticmethod
    def row(route, samples):
        return {"route": route, "attempted": samples, "successes": samples, "errorRate": 0, "failures": {},
                "minMs": 1, "p50Ms": 2, "p95Ms": 3, "maxMs": 4}

    def write(self, name, data):
        (self.root / name).write_text(json.dumps(data), encoding="utf-8")

    def change(self, name, mutate):
        data = json.loads((self.root / name).read_text(encoding="utf-8"))
        mutate(data)
        self.write(name, data)

    def verify(self):
        return MODULE.validate(self.root, self.trx, SHA, IMAGE)

    def test_complete_exact_revision(self):
        result = self.verify()
        self.assertTrue(result["verified"])
        self.assertEqual(result["pullAttempts"], 2)
        self.assertEqual(result["sqlTests"], 11)
        self.assertEqual(result["sequentialReads"], 360)
        self.assertEqual(result["concurrentReads"], 480)
        self.assertEqual(result["browserScenarios"], 2)

    def test_stale_concurrent_sha(self):
        self.change("sql-lab-concurrent.json", lambda d: d.update(checkoutRevision="c" * 40))
        with self.assertRaisesRegex(MODULE.EvidenceError, "stale"):
            self.verify()

    def test_wrong_digest(self):
        self.change("sql-lab-pull.json", lambda d: d.update(expectedDigest="sha256:" + "c" * 64))
        with self.assertRaisesRegex(MODULE.EvidenceError, "pinned pull"):
            self.verify()

    def test_missing_file(self):
        (self.root / "sql-lab-browser.json").unlink()
        with self.assertRaisesRegex(MODULE.EvidenceError, "missing"):
            self.verify()

    def test_duplicated_stage_cannot_replace_missing_route(self):
        self.change("sql-lab-concurrent.json", lambda d: d["results"].__setitem__(1, d["results"][0]))
        with self.assertRaisesRegex(MODULE.EvidenceError, "matrix"):
            self.verify()

    def test_failed_concurrent_request(self):
        self.change("sql-lab-concurrent.json", lambda d: d["results"][0].update(successes=39, errorRate=0.025))
        with self.assertRaisesRegex(MODULE.EvidenceError, "failed"):
            self.verify()

    def test_invalid_latency(self):
        self.change("sql-lab-summary.json", lambda d: d["routes"][0].update(p95Ms=100))
        with self.assertRaisesRegex(MODULE.EvidenceError, "sequential"):
            self.verify()

    def test_skipped_sql_test(self):
        self.trx.write_text(self.trx.read_text().replace('passed="11"', 'passed="10"').replace('notExecuted="0"', 'notExecuted="1"'))
        with self.assertRaisesRegex(MODULE.EvidenceError, "SQL test counters"):
            self.verify()

    def test_http_summary_does_not_match(self):
        self.change("sql-lab-summary.json", lambda d: d.update(httpStatuses={"200": 36}))
        with self.assertRaisesRegex(MODULE.EvidenceError, "histogram"):
            self.verify()

    def test_browser_steps_incomplete(self):
        self.change("sql-lab-browser.json", lambda d: d["tests"][0]["steps"].pop())
        with self.assertRaisesRegex(MODULE.EvidenceError, "journey"):
            self.verify()


if __name__ == "__main__":
    unittest.main()

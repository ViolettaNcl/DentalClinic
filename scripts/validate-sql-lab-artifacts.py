"""Validate complete, exact-revision SQL Lab evidence before accepting CI."""
import argparse
from collections import Counter
import json
import math
from pathlib import Path
import re
import sys
import xml.etree.ElementTree as ET

ROUTES = {"/health", "/api/clinic/profile", "/api/doctor", "/api/service"}
LEVELS = {1, 4, 8}
MAX_BYTES = 16 * 1024 * 1024


class EvidenceError(ValueError):
    pass


def require(condition, label):
    if not condition:
        raise EvidenceError(label)


def read_bytes(path):
    require(path.is_file() and 0 < path.stat().st_size <= MAX_BYTES,
            "missing, empty or oversized evidence: " + path.name)
    return path.read_bytes()


def load_json(root, filename):
    try:
        return json.loads(read_bytes(root / filename))
    except (UnicodeError, json.JSONDecodeError):
        raise EvidenceError("invalid JSON evidence: " + filename) from None


def valid_latency(row):
    fields = ("minMs", "p50Ms", "p95Ms", "maxMs")
    numbers = [row.get(field) for field in fields]
    return (all(type(v) in (int, float) and math.isfinite(v) and v >= 0 for v in numbers)
            and numbers == sorted(numbers))


def valid_read_row(row, samples):
    return (row.get("attempted") == samples and row.get("successes") == samples
            and row.get("errorRate") == 0 and row.get("failures") == {}
            and valid_latency(row))


def validate(root, trx, revision, image):
    require(re.fullmatch(r"[a-f0-9]{40}", revision) is not None, "invalid expected revision")
    match = re.fullmatch(r"mcr\.microsoft\.com/mssql/server:[a-zA-Z0-9._-]+@(sha256:[a-f0-9]{64})", image)
    require(match is not None, "invalid pinned image reference")
    digest = match.group(1)
    canonical = "mcr.microsoft.com/mssql/server@" + digest

    pull = load_json(root, "sql-lab-pull.json")
    require(pull.get("schemaVersion") == 1 and pull.get("status") == "verified"
            and type(pull.get("attempts")) is int and 1 <= pull["attempts"] <= 3
            and pull.get("expectedDigest") == digest, "pinned pull not verified")
    images = load_json(root, "sql-lab-image.json")
    require(isinstance(images, list) and canonical in images, "runtime image digest mismatch")
    version = read_bytes(root / "sql-lab-version.txt").decode("utf-8").strip()
    require(re.fullmatch(r"16\.\d+\.\d+\.\d+", version) is not None, "unexpected SQL Server version")

    raw = load_json(root, "sql-lab-benchmark.json")
    summary = load_json(root, "sql-lab-summary.json")
    require(raw.get("schemaVersion") == 1 and raw.get("completed") is True
            and raw.get("checkoutRevision") == revision, "raw sequential evidence is stale or incomplete")
    require(summary.get("schemaVersion") == 1 and summary.get("checkoutRevision") == revision
            and summary.get("sqlServerVersion") == version and summary.get("imageDigests") == images
            and summary.get("measuredRequests") == 360 and summary.get("warmups") == 60,
            "sequential evidence metadata mismatch")
    rows = summary.get("routes", [])
    require(Counter(row.get("route") for row in rows) == Counter(ROUTES)
            and all(valid_read_row(row, 90) for row in rows), "sequential measurements incomplete")

    concurrent = load_json(root, "sql-lab-concurrent.json")
    require(concurrent.get("schemaVersion") == 1 and concurrent.get("checkoutRevision") == revision
            and concurrent.get("completed") is True and concurrent.get("levels") == [1, 4, 8]
            and concurrent.get("options", {}).get("samples") == 40,
            "concurrent evidence is stale or incomplete")
    warmups = concurrent.get("warmup", [])
    require(Counter(row.get("route") for row in warmups) == Counter(ROUTES)
            and all(row.get("outcome") == "ok" and row.get("status") == 200 for row in warmups),
            "concurrent warmup incomplete")
    measured = concurrent.get("results", [])
    matrix = Counter((row.get("route"), row.get("concurrency")) for row in measured)
    require(matrix == Counter((route, level) for route in ROUTES for level in LEVELS),
            "concurrent stage matrix incomplete or duplicated")
    for row in measured:
        peak = row.get("peakInFlight")
        throughput = row.get("successfulRequestsPerSecond")
        require(valid_read_row(row, 40) and type(peak) is int and 1 <= peak <= row["concurrency"]
                and type(throughput) in (int, float) and math.isfinite(throughput) and throughput > 0,
                "concurrent stage has failed or invalid measurements")

    http = load_json(root, "sql-lab-http.json")
    steps = http.get("steps", [])
    require(http.get("passed") is True and len(steps) == 36 and summary.get("httpRequests") == len(steps),
            "HTTP scenario evidence incomplete")
    require(all(type(row.get("status")) is int for row in steps), "HTTP status evidence invalid")
    histogram = dict(Counter(str(row["status"]) for row in steps))
    require(summary.get("httpStatuses") == histogram, "HTTP evidence histogram mismatch")

    browser = load_json(root, "sql-lab-browser.json")
    scenarios = browser.get("tests", [])
    require(browser.get("schemaVersion") == 1 and browser.get("status") == "passed"
            and browser.get("total") == browser.get("passed") == len(scenarios) == 2
            and all(row.get("status") == "passed" for row in scenarios), "browser evidence incomplete")
    journey = [row for row in scenarios if row.get("title") == "real patient and admin browser journey on SQL Server"]
    require(len(journey) == 1 and len(journey[0].get("steps", [])) >= 8
            and all(step.get("passed") is True for step in journey[0]["steps"]),
            "authenticated browser journey incomplete")

    try:
        root_xml = ET.fromstring(read_bytes(trx))
        counters = [node for node in root_xml.iter() if node.tag.rsplit("}", 1)[-1] == "Counters"]
        require(len(counters) == 1, "TRX counters missing or ambiguous")
        c = counters[0].attrib
        total = int(c["total"])
        require(total >= 11 and int(c["executed"]) == int(c["passed"]) == total
                and all(int(c.get(key, "-1")) == 0 for key in ("failed", "error", "timeout", "aborted", "notExecuted")),
                "SQL test counters incomplete or failed")
    except (ET.ParseError, KeyError, TypeError, ValueError) as error:
        if isinstance(error, EvidenceError):
            raise
        raise EvidenceError("invalid TRX evidence") from None

    return {"schemaVersion": 1, "checkoutRevision": revision, "verified": True,
            "scope": "disposable local SQL Server and synthetic HTTP/Chromium only",
            "imageDigest": digest, "sqlServerVersion": version, "pullAttempts": pull["attempts"],
            "sqlTests": total, "httpScenarios": len(steps), "sequentialReads": 360,
            "concurrentReads": sum(row["successes"] for row in measured),
            "browserScenarios": len(scenarios)}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--root", type=Path, default=Path("."))
    parser.add_argument("--trx", type=Path, required=True)
    parser.add_argument("--expected-revision", required=True)
    parser.add_argument("--image", required=True)
    args = parser.parse_args()
    output = args.root / "sql-lab-acceptance.json"
    try:
        report = validate(args.root, args.trx, args.expected_revision, args.image)
    except (EvidenceError, OSError, UnicodeError, AttributeError, TypeError, KeyError) as error:
        # Never copy artifact content, environment or connection details into logs.
        reason = str(error) if isinstance(error, EvidenceError) else "missing or malformed evidence"
        report = {"schemaVersion": 1, "verified": False, "reason": reason}
        output.write_text(json.dumps(report, indent=2) + "\n", encoding="utf-8")
        print(json.dumps(report), file=sys.stderr)
        return 1
    output.write_text(json.dumps(report, indent=2) + "\n", encoding="utf-8")
    print(json.dumps(report))
    return 0


if __name__ == "__main__":
    sys.exit(main())

#!/usr/bin/env python3
"""Mutation checks for CIS closed schemas and milestone foreign keys."""
from __future__ import annotations

import copy
import json
from pathlib import Path

import validate as contract


ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "assets" / "data"


def load(path: Path) -> object:
    return json.loads(path.read_text(encoding="utf-8"))


def main() -> int:
    products: list[dict] = []
    for path in sorted((DATA / "categories").glob("*.json")):
        payload = load(path)
        products.extend(payload.get("products", payload))
    kernels_payload = load(DATA / "kernels.json")
    kernels = kernels_payload.get("kernels", kernels_payload)
    vendors_payload = load(DATA / "vendors.json")
    vendors = vendors_payload.get("vendors", vendors_payload)
    milestones = load(DATA / "breakthroughs.json")["milestones"]
    policies = load(DATA / "policies.json")["policies"]

    reports = load(DATA / "market-stats.json")
    assert not contract.validate_revenue(reports)
    assert contract.validate_revenue({**reports, "unit": "CNY_bn"})
    assert contract.validate_revenue({**reports, "reports": reports["reports"][:-1]})
    for key, value in (
        ("revenue", 0),
        ("yoy_pct", None),
        ("software_products_yoy_pct", False),
        ("published", "2026-02-31"),
        ("source_url", "https://example.org/art/test"),
    ):
        changed = copy.deepcopy(reports)
        changed["reports"][-1][key] = value
        assert contract.validate_revenue(changed), key
    # A release can quote rates without disclosing the cumulative amount.
    changed = copy.deepcopy(reports)
    changed["reports"][-1]["revenue"] = None
    assert not contract.validate_revenue(changed)
    del changed["reports"][-1]["revenue"]
    assert contract.validate_revenue(changed)

    for definition, rows in (
        ("product", products),
        ("kernel", kernels),
        ("vendor", vendors),
        ("milestone", milestones),
    ):
        for row in rows:
            issues = contract.strict_object_issues(row, definition, f"{definition}:{row.get('id')}")
            assert not issues, issues

    unknown = copy.deepcopy(products[0])
    unknown["undeclared_research_note"] = "must fail"
    issues = contract.strict_object_issues(unknown, "product", "mutation-product")
    assert any("unexpected fields" in issue for issue in issues), issues

    capability_row = next(product for product in products if isinstance(product.get("capabilities"), dict))
    mutated_capabilities = copy.deepcopy(capability_row)
    mutated_capabilities["capabilities"]["unknown_bucket"] = []
    issues = contract.validate_product(mutated_capabilities, "mutation-capabilities")
    assert any("capabilities has unexpected fields" in issue for issue in issues), issues

    documented = [
        p for p in products if any("capability_keys" in s for s in p["sources"])
    ]
    assert len(products) == len({p["id"] for p in products}) == 325
    assert len(documented) == 49
    assert sum("capabilities" in p for p in products) == 65
    assert sum("capability_keys" in s for p in documented for s in p["sources"]) == 55
    sample = next(p for p in documented if p["id"] == "zwcad")
    assert not contract.validate_product(sample, "feature-control")
    for field, value in (
        ("capability_keys", []),
        ("capability_keys", ["invented_function"]),
        ("capability_keys", ["drafting_2d"]),
        ("capability_keys", ["drafting_2d", "ext_api", "ext_api"]),
        ("support_scope", "entity_identity"),
        ("label_en", ""),
        ("accessed", None),
    ):
        changed = copy.deepcopy(sample)
        evidence = next(s for s in changed["sources"] if "capability_keys" in s)
        evidence[field] = value
        assert contract.validate_product(changed, "feature-mutation"), field
    changed = copy.deepcopy(sample)
    del changed["capabilities"]
    assert contract.validate_product(changed, "unrecorded-claim")
    changed = copy.deepcopy(sample)
    changed["sources"] = [s for s in changed["sources"] if "capability_keys" in s]
    assert contract.validate_product(changed, "missing-identity")
    changed = copy.deepcopy(sample)
    changed["capabilities"]["partial"].append("drafting_2d")
    assert contract.validate_product(changed, "duplicate-key")

    product_ids = {product["id"] for product in products}
    vendor_ids = {vendor["id"] for vendor in vendors}
    policy_ids = {policy["id"] for policy in policies}
    for milestone in milestones:
        issues = contract.validate_milestone_references(
            milestone,
            f"milestone:{milestone['id']}",
            product_ids,
            vendor_ids,
            policy_ids,
        )
        assert not issues, issues

    orphan = copy.deepcopy(milestones[0])
    orphan["related_policy_ids"] = ["missing-policy"]
    issues = contract.validate_milestone_references(
        orphan,
        "mutation-orphan",
        product_ids,
        vendor_ids,
        policy_ids,
    )
    assert any("related_policy_ids references unknown policy" in issue for issue in issues), issues

    print(
        "test_data_contract: OK "
        f"({len(products)} products, {len(kernels)} kernels, "
        f"{len(milestones)} milestones; unknown fields and orphan policy FK rejected)"
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

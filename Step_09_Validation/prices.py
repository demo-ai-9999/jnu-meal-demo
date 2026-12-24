def budget_report(rows, budget):
    """미확인 가격을 0원으로 처리하지 않는다. 상한 금액은 포함한다."""
    if budget < 0:
        raise ValueError("예산은 0원 이상이어야 합니다.")
    known = [r for r in rows if r["price"] is not None]
    allowed = [r for r in known if r["price"] <= budget]
    return {
        "items": sorted(allowed, key=lambda r: r["price"]),
        "unknown": [r["restaurant"] for r in rows if r["price"] is None],
        "over_budget": len(known) - len(allowed),
    }

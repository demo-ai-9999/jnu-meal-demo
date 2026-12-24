"""공식 페이지를 식당 → 끼니·가격 → 날짜별 식단 순서로 읽는다."""
import re
from datetime import date
from pathlib import Path

import httpx
from bs4 import BeautifulSoup
from runtime import now

URL = "https://today.jnu.ac.kr/Program/MealPlan.aspx"


class MenuError(Exception):
    pass


def closest_date(label, today):
    # 원문은 월-일만 제공하므로 12월과 1월 경계도 고려한다.
    found = re.match(r"(\d{1,2})-(\d{1,2})", label)
    if not found:
        raise MenuError("날짜 형식 변경")
    month, day = map(int, found.groups())
    choices = []
    for year in (today.year - 1, today.year, today.year + 1):
        try:
            choices.append(date(year, month, day))
        except ValueError:
            continue
    if not choices:
        raise MenuError("유효하지 않은 날짜")
    return min(choices, key=lambda d: abs(d - today)).isoformat()


def parse(html, today):
    soup = BeautifulSoup(html, "html.parser")
    sections = soup.select(".meal .cont-b")
    if not sections:
        raise MenuError("식당 구역이 없습니다. 공식 페이지 구조를 확인하세요.")
    rows = []
    tables = 0
    for section in sections:
        title = section.find("h5")
        if not title or " - " not in title.get_text():
            raise MenuError("식당 제목 형식 변경")
        campus, restaurant = title.get_text(strip=True).split(":")[0].split(" - ", 1)
        for block in section.select(".menu-container"):
            if block.get("data-isoperating") == "N":
                continue
            if not block.p or not block.table:
                raise MenuError("끼니 제목 또는 식단 표 누락")
            tables += 1
            header = " ".join(block.p.stripped_strings)
            if "임시 중단" in header:
                continue
            meal = re.search("조식|중식|석식", header)
            amount = re.search(r":\s*([0-9,]+)\s*원", header)
            price = int(amount[1].replace(",", "")) if amount else None
            for tr in block.table.select("tr"):
                cells = [cell.get_text(" ", strip=True) for cell in tr.select("td")]
                if not cells or tr.get("id") == "emptyData":
                    continue
                if len(cells) != 3:
                    raise MenuError("날짜·메뉴명·내용 열을 확인하세요.")
                label, name, content = cells
                if content in ("", "-", "미게시") or re.search("휴무|휴업|미운영|운영 중단|제공 없음", name + content):
                    continue
                rows.append(dict(date=closest_date(label, today), campus=campus.strip(),
                                 restaurant=restaurant.strip(), meal=meal[0] if meal else "기타",
                                 name=name, menu=content, price=price))
    if not tables:
        raise MenuError("운영 중인 식단 표를 찾지 못했습니다.")
    return rows


def load_menu(sample=False):
    if sample:
        html = Path(__file__).with_name("practice.html").read_text(encoding="utf-8")
    else:
        try:
            response = httpx.get(URL, timeout=12, follow_redirects=True)
            response.raise_for_status()
            html = response.text
        except httpx.HTTPError as exc:
            raise MenuError(f"공식 페이지 요청 실패 ({type(exc).__name__})") from exc
    stamp = now()
    rows = parse(html, date(2027, 1, 7) if sample else stamp.date())
    return {"source": "가상 실습용 식단" if sample else URL,
            "fetched_at": stamp.isoformat(timespec="seconds"), "rows": rows}

#!/usr/bin/env python3
"""Refresh harian lowongan HRGA memakai JobSpy -> API impor /job.

Volume kecil dan sopan: tanpa login, tanpa proxy/bypass anti-bot.
Token impor dibaca dari environment JOB_API_TOKEN; bila kosong, script
berjalan dry-run dan hanya mencetak ringkasan jumlah.

Exit code:
  0  sukses (termasuk dry-run dan tidak ada lowongan baru yang lolos filter)
  1  semua pencarian gagal
  3  POST impor gagal
"""

from __future__ import annotations

import argparse
import json
import math
import os
import re
import sys
import time
from datetime import date, datetime
from zoneinfo import ZoneInfo

API_URL = os.environ.get(
    "JOB_API_URL", "https://apriyadi.hmdn.workers.dev/api/job/jobs/import"
)
SITES = ["seek", "indeed", "linkedin"]
SITE_LABELS = {"seek": "JobStreet", "indeed": "Indeed", "linkedin": "LinkedIn"}
SEARCH_TERMS = ["HRGA", "HRD", "Recruitment", "General Affairs"]
LOCATION = "Surabaya"
DISTANCE_MILES = 25  # mencakup Sidoarjo
HOURS_OLD = 72
RESULTS_WANTED = 15
DELAY_SECONDS = 5
SALARY_FLOOR_IDR = 5_000_000

TITLE_RE = re.compile(
    r"\b(hr|hrd|hrga|ga|human\s+resources?|human\s+capital|general\s+affairs?"
    r"|recruit\w*|talent\s+acquisition|people\s*(?:&|and)\s*culture|p&c)\b",
    re.IGNORECASE,
)
EXCLUDE_RE = re.compile(
    r"\b(intern|internship|magang|part[-\s]?time|paruh\s+waktu)\b", re.IGNORECASE
)
AGE_RE = re.compile(
    r"(usia|umur|age)[^.\n]{0,40}?\d{2}|maksimal\s+\d{2}\s+tahun|max\.?\s*\d{2}\s+years",
    re.IGNORECASE,
)


def clean(value):
    """None-kan nilai kosong/NaN dari dataframe; string di-trim."""
    if value is None:
        return None
    if isinstance(value, float) and math.isnan(value):
        return None
    if isinstance(value, (list, tuple)):
        parts = [clean(v) for v in value]
        parts = [p for p in parts if p]
        return ", ".join(parts) if parts else None
    text = str(value).strip()
    if not text or text.lower() in {"nan", "none", "nat", "<na>"}:
        return None
    return text


def clean_number(value):
    if value is None or (isinstance(value, float) and math.isnan(value)):
        return None
    try:
        number = float(str(value).replace(",", ""))
    except (TypeError, ValueError):
        return None
    return number if math.isfinite(number) and number > 0 else None


def truthy(value):
    if isinstance(value, bool):
        return value
    return str(value).strip().lower() in {"true", "1", "yes", "remote"}


def strip_html(text):
    text = re.sub(r"<[^>]+>", " ", text or "")
    return re.sub(r"\s+", " ", text).strip()


def parse_date(value):
    if value is None or (isinstance(value, float) and math.isnan(value)):
        return None
    if isinstance(value, datetime):
        return value.date().isoformat()
    if isinstance(value, date):
        return value.isoformat()
    text = clean(value)
    if not text:
        return None
    match = re.search(r"\d{4}-\d{2}-\d{2}", text)
    return match.group(0) if match else None


def monthly_salary(row):
    """Kembalikan (salaryMin, salaryMax, salaryText) dalam IDR/bulan.

    Hanya interval monthly/yearly yang dikonversi. Mata uang non-IDR tidak
    dikonversi (tidak ada kurs tebakan) dan diperlakukan belum terkonfirmasi.
    """
    currency = (clean(row.get("currency")) or "IDR").upper()
    interval = (clean(row.get("interval")) or "").lower()
    min_amount = clean_number(row.get("min_amount"))
    max_amount = clean_number(row.get("max_amount"))

    if min_amount is None and max_amount is None:
        return None, None, "Gaji belum terkonfirmasi"
    if currency not in {"IDR", "RP", "RUPIAH"}:
        return None, None, "Gaji belum terkonfirmasi (mata uang non-IDR di sumber)"
    if interval in {"yearly", "year", "annual", "annually", "per year"}:
        divisor = 12
    elif interval in {"monthly", "month", "per month", ""}:
        divisor = 1
    else:
        return None, None, "Gaji belum terkonfirmasi"

    salary_min = round(min_amount / divisor) if min_amount else None
    salary_max = round(max_amount / divisor) if max_amount else None
    if salary_min and salary_max and salary_min > salary_max:
        salary_min, salary_max = salary_max, salary_min
    return salary_min, salary_max, None


def category_for(title):
    text = title.lower()
    if "recruit" in text or "talent acquisition" in text:
        return "Recruitment"
    if "hrga" in text or "general affair" in text or re.search(r"\bga\b", text):
        return "HRGA"
    return "HRD/HR"


def red_flags(text):
    flags = []
    lowered = text.lower()
    if "bpjs" in lowered or "payroll" in lowered:
        flags.append(
            "Syarat menyebut BPJS/payroll — tidak diklaim di profil; "
            "verifikasi porsi tugasnya sebelum melamar."
        )
    if AGE_RE.search(text):
        flags.append("Ada batas usia di lowongan — cek kecocokan sebelum melamar.")
    if re.search(r"outsourc|manpower|penyalur", lowered):
        flags.append(
            "Terindikasi outsourcing/manpower — tanyakan penempatan internal "
            "atau perusahaan klien."
        )
    return flags


def map_row(row, today=None):
    """Map satu baris JobSpy ke format API; None bila tidak lolos filter."""
    today = today or datetime.now(ZoneInfo("Asia/Jakarta")).date().isoformat()
    title = clean(row.get("title"))
    company = clean(row.get("company"))
    location = clean(row.get("location"))
    if not title or not company:
        return None
    if not TITLE_RE.search(title):
        return None

    job_type = clean(row.get("job_type"))
    if EXCLUDE_RE.search(title) or (job_type and EXCLUDE_RE.search(job_type)):
        return None

    is_remote = truthy(row.get("is_remote"))
    location_text = (location or "").lower()
    in_area = "surabaya" in location_text or "sidoarjo" in location_text
    remote_indonesia = is_remote and (
        not location
        or any(
            word in location_text
            for word in ("indonesia", "surabaya", "sidoarjo", "remote", "jawa timur")
        )
    )
    if not in_area and not remote_indonesia:
        return None
    if not location:
        location = "Remote, Indonesia"

    salary_min, salary_max, salary_text = monthly_salary(row)
    if salary_max is not None and salary_max < SALARY_FLOOR_IDR:
        return None

    description = strip_html(clean(row.get("description")) or "")
    requirements = description[:3500]
    flags = red_flags(f"{title}\n{description}")
    if salary_min is not None and salary_min < SALARY_FLOOR_IDR <= (salary_max or 0):
        flags.append("Range gaji menyeberang di bawah Rp5 juta — nego gaji wajib.")

    site = (clean(row.get("site")) or "").lower()
    source_url = clean(row.get("job_url")) or clean(row.get("job_url_direct"))

    return {
        "title": title[:200],
        "company": company[:200],
        "location": location[:200],
        "category": category_for(title),
        "workMode": "remote" if is_remote else "tidak_diketahui",
        "jobType": job_type,
        "salaryMin": salary_min,
        "salaryMax": salary_max,
        "salaryText": salary_text,
        "source": SITE_LABELS.get(site, site.title() or "JobSpy"),
        "sourceUrl": source_url,
        "requirements": requirements,
        "recruitEmail": None,
        "companyType": clean(row.get("company_industry")),
        "companyAddress": clean(row.get("company_addresses")),
        "companyProfile": None,
        "companyNotes": " ".join(flags) or None,
        "companySourceUrl": source_url,
        "companyCheckedAt": today,
        "postedDate": parse_date(row.get("date_posted")),
        "deadlineDate": None,
        "notes": (
            f"Refresh otomatis JobSpy {today}; "
            "verifikasi detail di sumber sebelum melamar."
        ),
    }


def dedupe(jobs):
    seen = set()
    unique = []
    for job in jobs:
        key = (job.get("sourceUrl") or "").lower() or "|".join(
            [job["company"], job["title"], job["location"]]
        ).lower()
        if key in seen:
            continue
        seen.add(key)
        unique.append(job)
    return unique


def scrape():
    """Jalankan pencarian kecil per search term. Kembalikan (rows, stats)."""
    from jobspy import scrape_jobs

    rows = []
    stats = {"per_site": {}, "errors": {}, "searches_ok": 0, "searches_failed": 0}
    for index, term in enumerate(SEARCH_TERMS):
        if index:
            time.sleep(DELAY_SECONDS)
        try:
            frame = scrape_jobs(
                site_name=SITES,
                search_term=term,
                location=LOCATION,
                distance=DISTANCE_MILES,
                results_wanted=RESULTS_WANTED,
                hours_old=HOURS_OLD,
                country_indeed="Indonesia",
                linkedin_fetch_description=True,
                verbose=0,
            )
        except Exception as exc:  # satu pencarian gagal tidak menggagalkan run
            stats["searches_failed"] += 1
            stats["errors"][term] = str(exc)[:300]
            print(f"[job-refresh] pencarian {term!r} gagal: {exc}", file=sys.stderr)
            if "429" in str(exc):
                print("[job-refresh] kena 429, berhenti mencari.", file=sys.stderr)
                break
            continue

        stats["searches_ok"] += 1
        errors = {}
        if frame is not None:
            errors = getattr(frame, "attrs", {}).get("errors", {}) or {}
        rate_limited = False
        for site, message in errors.items():
            stats["errors"][f"{term}/{site}"] = str(message)[:300]
            print(f"[job-refresh] error {term}/{site}: {message}", file=sys.stderr)
            if "429" in str(message):
                rate_limited = True

        if frame is not None and len(frame):
            for record in frame.to_dict("records"):
                rows.append(record)
                site = (clean(record.get("site")) or "unknown").lower()
                stats["per_site"][site] = stats["per_site"].get(site, 0) + 1
        if rate_limited:
            print("[job-refresh] kena 429, berhenti mencari.", file=sys.stderr)
            break
    return rows, stats


def post_import(jobs, token):
    """POST impor; retry terbatas hanya 5xx/network. Kembalikan (ok, detail)."""
    import requests

    last_error = None
    for attempt in range(3):
        if attempt:
            time.sleep(2 * attempt)
        try:
            response = requests.post(
                API_URL,
                json={"jobs": jobs},
                headers={"Authorization": f"Bearer {token}"},
                timeout=30,
            )
        except requests.RequestException as exc:
            last_error = f"network: {exc}"
            continue
        if response.status_code < 300:
            try:
                return True, response.json()
            except ValueError:
                return True, {"status": response.status_code}
        detail = f"HTTP {response.status_code}: {response.text[:300]}"
        if response.status_code < 500:
            # 401/403/429 dan 4xx lain tidak di-retry.
            return False, detail
        last_error = detail
    return False, last_error or "POST gagal tanpa detail"


def run(dry_run=False):
    rows, stats = scrape()
    today = datetime.now(ZoneInfo("Asia/Jakarta")).date().isoformat()
    jobs = dedupe(
        [job for job in (map_row(row, today) for row in rows) if job is not None]
    )
    summary = {
        "scraped": len(rows),
        "per_site": stats["per_site"],
        "errors": stats["errors"],
        "after_filter": len(jobs),
    }
    print(f"[job-refresh] ringkasan: {json.dumps(summary, ensure_ascii=False)}")

    if stats["searches_ok"] == 0:
        print("[job-refresh] semua pencarian gagal.", file=sys.stderr)
        return 1

    token = os.environ.get("JOB_API_TOKEN", "").strip()
    if dry_run or not token:
        print(
            "[job-refresh] dry-run (JOB_API_TOKEN kosong / --dry-run): "
            f"{len(jobs)} lowongan siap impor, tidak dikirim."
        )
        return 0
    if not jobs:
        print("[job-refresh] tidak ada lowongan lolos filter; impor dilewati.")
        return 0

    ok, detail = post_import(jobs, token)
    if not ok:
        print(f"[job-refresh] impor gagal: {detail}", file=sys.stderr)
        return 3
    print(f"[job-refresh] impor selesai: {json.dumps(detail, ensure_ascii=False)[:500]}")
    return 0


def self_test():
    today = "2026-12-17"
    samples = [
        {  # lolos: gaji bulanan di atas lantai
            "site": "seek", "title": "HRGA Staff", "company": "PT Contoh",
            "location": "Surabaya, East Java", "job_type": "fulltime",
            "interval": "monthly", "min_amount": 5500000, "max_amount": 7000000,
            "currency": "IDR", "is_remote": False,
            "description": "<p>Rekrutmen dan GA.</p>",
            "job_url": "https://example.invalid/1", "date_posted": "2026-12-16",
            "company_industry": "Manufaktur",
        },
        {  # lolos: gaji tahunan dikonversi, ada red flag BPJS/payroll + usia
            "site": "indeed", "title": "HRD Supervisor", "company": "PT Tahunan",
            "location": "Sidoarjo", "job_type": "fulltime",
            "interval": "yearly", "min_amount": 72000000, "max_amount": 96000000,
            "currency": "IDR", "is_remote": False,
            "description": "Mengurus BPJS dan payroll. Usia maksimal 35 tahun.",
            "job_url": "https://example.invalid/2",
        },
        {  # lolos: gaji kosong, remote Indonesia
            "site": "linkedin", "title": "Recruitment Specialist",
            "company": "PT Remote", "location": "Indonesia",
            "job_type": "fulltime", "is_remote": True,
            "description": "End-to-end recruitment.",
            "job_url": "https://example.invalid/3",
        },
        {  # dibuang: gaji jelas di bawah Rp5 juta
            "site": "seek", "title": "HR Admin", "company": "PT Murah",
            "location": "Surabaya", "interval": "monthly",
            "min_amount": 3000000, "max_amount": 4000000, "currency": "IDR",
            "job_url": "https://example.invalid/4",
        },
        {  # dibuang: intern
            "site": "linkedin", "title": "HR Intern", "company": "PT Magang",
            "location": "Surabaya", "job_type": "internship",
            "job_url": "https://example.invalid/5",
        },
        {  # dibuang: lokasi di luar area dan bukan remote
            "site": "indeed", "title": "HRGA Manager", "company": "PT Jauh",
            "location": "Jakarta", "interval": "monthly",
            "min_amount": 9000000, "max_amount": 12000000, "currency": "IDR",
            "job_url": "https://example.invalid/6",
        },
        {  # dibuang: judul tidak relevan
            "site": "seek", "title": "Sales Executive", "company": "PT Jualan",
            "location": "Surabaya", "interval": "monthly",
            "min_amount": 6000000, "max_amount": 8000000, "currency": "IDR",
            "job_url": "https://example.invalid/7",
        },
    ]
    mapped = [map_row(row, today) for row in samples]
    kept = [job for job in mapped if job is not None]
    assert len(kept) == 3, f"harusnya 3 lolos, dapat {len(kept)}"
    assert kept[0]["source"] == "JobStreet" and kept[0]["salaryMin"] == 5500000
    assert kept[0]["companyType"] == "Manufaktur"
    assert kept[1]["salaryMin"] == 6000000 and kept[1]["salaryMax"] == 8000000
    assert "BPJS/payroll" in kept[1]["companyNotes"]
    assert "batas usia" in kept[1]["companyNotes"]
    assert kept[2]["salaryText"] == "Gaji belum terkonfirmasi"
    assert kept[2]["workMode"] == "remote" and kept[2]["category"] == "Recruitment"
    assert len(dedupe(kept + kept)) == 3
    print("[job-refresh] self-test OK: 3/7 contoh lolos filter sesuai harapan.")
    return 0


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--dry-run", action="store_true", help="jangan POST impor")
    parser.add_argument(
        "--self-test", action="store_true", help="uji mapping/filter tanpa scrape"
    )
    args = parser.parse_args(argv)
    if args.self_test:
        return self_test()
    return run(dry_run=args.dry_run)


if __name__ == "__main__":
    raise SystemExit(main())

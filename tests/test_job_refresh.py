"""Unit test mapping/filter job_refresh tanpa scrape live."""

import importlib.util
import pathlib
import unittest

SCRIPT = pathlib.Path(__file__).resolve().parent.parent / "scripts" / "job_refresh.py"
spec = importlib.util.spec_from_file_location("job_refresh", SCRIPT)
job_refresh = importlib.util.module_from_spec(spec)
spec.loader.exec_module(job_refresh)

TODAY = "2026-12-17"


def row(**overrides):
    base = {
        "site": "seek",
        "title": "HRGA Staff",
        "company": "PT Contoh",
        "location": "Surabaya, East Java",
        "job_type": "fulltime",
        "interval": "monthly",
        "min_amount": 5_500_000,
        "max_amount": 7_000_000,
        "currency": "IDR",
        "is_remote": False,
        "description": "Rekrutmen dan general affairs.",
        "job_url": "https://example.invalid/job/1",
        "date_posted": "2026-12-16",
    }
    base.update(overrides)
    return base


class MapRowTest(unittest.TestCase):
    def test_keeps_matching_job(self):
        job = job_refresh.map_row(row(company_industry="Manufaktur"), TODAY)
        self.assertIsNotNone(job)
        self.assertEqual(job["source"], "JobStreet")
        self.assertEqual(job["category"], "HRGA")
        self.assertEqual(job["salaryMin"], 5_500_000)
        self.assertEqual(job["companyType"], "Manufaktur")
        self.assertEqual(job["companyCheckedAt"], TODAY)
        self.assertEqual(job["postedDate"], "2026-12-16")

    def test_yearly_salary_converted_and_red_flags(self):
        job = job_refresh.map_row(
            row(
                site="indeed",
                title="HRD Supervisor",
                location="Sidoarjo",
                interval="yearly",
                min_amount=72_000_000,
                max_amount=96_000_000,
                description="Mengurus BPJS dan payroll. Usia maksimal 35 tahun.",
            ),
            TODAY,
        )
        self.assertEqual(job["salaryMin"], 6_000_000)
        self.assertEqual(job["salaryMax"], 8_000_000)
        self.assertIn("BPJS/payroll", job["companyNotes"])
        self.assertIn("batas usia", job["companyNotes"])

    def test_unknown_salary_remote_kept(self):
        job = job_refresh.map_row(
            row(
                site="linkedin",
                title="Recruitment Specialist",
                location="Indonesia",
                is_remote=True,
                min_amount=None,
                max_amount=None,
                interval=None,
                currency=None,
            ),
            TODAY,
        )
        self.assertIsNotNone(job)
        self.assertEqual(job["salaryText"], "Gaji belum terkonfirmasi")
        self.assertEqual(job["workMode"], "remote")
        self.assertEqual(job["category"], "Recruitment")

    def test_below_salary_floor_dropped(self):
        self.assertIsNone(
            job_refresh.map_row(row(min_amount=3_000_000, max_amount=4_000_000), TODAY)
        )

    def test_crossing_range_kept_with_negotiation_flag(self):
        job = job_refresh.map_row(
            row(min_amount=4_500_000, max_amount=6_000_000), TODAY
        )
        self.assertIsNotNone(job)
        self.assertIn("nego gaji wajib", job["companyNotes"])

    def test_intern_and_part_time_dropped(self):
        self.assertIsNone(job_refresh.map_row(row(title="HR Intern"), TODAY))
        self.assertIsNone(job_refresh.map_row(row(job_type="parttime"), TODAY))

    def test_out_of_area_and_irrelevant_title_dropped(self):
        self.assertIsNone(job_refresh.map_row(row(location="Jakarta"), TODAY))
        self.assertIsNone(job_refresh.map_row(row(title="Sales Executive"), TODAY))

    def test_non_idr_salary_not_converted(self):
        job = job_refresh.map_row(
            row(currency="USD", min_amount=500, max_amount=800), TODAY
        )
        self.assertIsNotNone(job)
        self.assertIsNone(job["salaryMax"])
        self.assertIn("non-IDR", job["salaryText"])

    def test_outsourcing_flag(self):
        job = job_refresh.map_row(
            row(description="Penempatan outsourcing di perusahaan klien."), TODAY
        )
        self.assertIn("outsourcing", job["companyNotes"])

    def test_dedupe_by_url(self):
        job = job_refresh.map_row(row(), TODAY)
        self.assertEqual(len(job_refresh.dedupe([job, dict(job)])), 1)


if __name__ == "__main__":
    unittest.main()

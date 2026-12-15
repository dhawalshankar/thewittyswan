import os
import subprocess
import sys
import tempfile
import unittest
from datetime import datetime
from pathlib import Path
from shutil import which

from scripts.scheduled_publishing import IST, find_due_posts


class ScheduledPublishingTests(unittest.TestCase):
    def setUp(self):
        self.temporary_directory = tempfile.TemporaryDirectory()
        self.repository = Path(self.temporary_directory.name)
        self.posts = self.repository / "_posts" / "netsec"
        self.posts.mkdir(parents=True)

    def tearDown(self):
        self.temporary_directory.cleanup()

    def write_post(self, name, date, extra_front_matter=""):
        path = self.posts / name
        path.write_text(
            f"---\ntitle: Test post\ndate: {date}\n{extra_front_matter}---\nBody\n",
            encoding="utf-8",
        )
        return path

    def test_only_newly_due_published_posts_are_returned(self):
        due = self.write_post("2026-12-15-due.md", "2026-12-15 10:00:00 +05:30")
        self.write_post("2026-12-15-already-due.md", "2026-12-15 09:58:00 +05:30")
        self.write_post("2026-12-15-future.md", "2026-12-15 10:01:00 +05:30")
        self.write_post(
            "2026-12-15-draft.md",
            "2026-12-15 09:00:00 +05:30",
            "draft: true\n",
        )
        self.write_post(
            "2026-12-15-unpublished.md",
            "2026-12-15 09:00:00 +05:30",
            "published: false\n",
        )

        due_posts = find_due_posts(
            self.repository,
            datetime(2026, 12, 15, 10, 0, tzinfo=IST),
            datetime(2026, 12, 15, 9, 59, tzinfo=IST),
        )

        self.assertEqual([post.path for post in due_posts], [due])

    def test_cli_writes_due_status_for_github_actions(self):
        self.write_post("2026-12-15-due-🌐.md", "2026-12-15 10:00:00 +05:30")
        output = self.repository / "github-output.txt"
        script = Path(__file__).resolve().parents[1] / "scripts" / "scheduled_publishing.py"

        subprocess.run(
            [
                sys.executable,
                str(script),
                "--now",
                "2026-12-15T10:00:00+05:30",
            ],
            check=True,
            env={
                **os.environ,
                "GITHUB_OUTPUT": str(output),
                "PYTHONIOENCODING": "cp1252",
            },
        )

        self.assertEqual(output.read_text(encoding="utf-8"), "due=true\n")

    def test_posts_with_non_ist_offsets_are_rejected(self):
        self.write_post("2026-12-15-wrong-zone.md", "2026-12-15 10:00:00 +00:00")

        with self.assertRaisesRegex(ValueError, "Asia/Kolkata"):
            find_due_posts(self.repository, datetime(2026, 12, 15, 11, tzinfo=IST))

    @unittest.skipUnless(which("bundle"), "Ruby Bundler is required for the Jekyll build test")
    def test_jekyll_build_hides_future_and_draft_posts(self):
        project = Path(__file__).resolve().parents[1]
        fixtures = {
            project / "_posts" / "netsec" / "2099-01-01-scheduled-visibility-fixture.md": (
                "---\ntitle: Scheduled visibility fixture\n"
                "date: 2099-01-01 09:00:00 +05:30\ncategories: [netsec]\n---\nFuture\n"
            ),
            project / "_posts" / "netsec" / "2020-01-01-draft-visibility-fixture.md": (
                "---\ntitle: Draft visibility fixture\n"
                "date: 2020-01-01 09:00:00 +05:30\ncategories: [netsec]\n"
                "draft: true\n---\nDraft\n"
            ),
        }
        created = []
        with tempfile.TemporaryDirectory() as output:
            try:
                for path, content in fixtures.items():
                    if path.exists():
                        self.fail(f"Unexpected existing test fixture: {path}")
                    path.write_text(content, encoding="utf-8")
                    created.append(path)

                command = ["bundle", "exec", "jekyll", "build", "--destination", output]
                if os.name == "nt":
                    command = subprocess.list2cmdline(command)
                subprocess.run(
                    command,
                    cwd=project,
                    check=True,
                    shell=os.name == "nt",
                    text=True,
                )

                self.assertFalse(
                    (Path(output) / "netsec" / "scheduled-visibility-fixture" / "index.html").exists()
                )
                self.assertFalse(
                    (Path(output) / "netsec" / "draft-visibility-fixture" / "index.html").exists()
                )
            finally:
                for path in created:
                    path.unlink(missing_ok=True)


if __name__ == "__main__":
    unittest.main()

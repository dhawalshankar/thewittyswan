#!/usr/bin/env python3
"""Find IST-scheduled posts that became publishable since the previous check."""

from __future__ import annotations

import argparse
import os
import re
import sys
from dataclasses import dataclass
from datetime import datetime, timedelta, timezone
from pathlib import Path
from zoneinfo import ZoneInfo, ZoneInfoNotFoundError

IST_OFFSET = timedelta(hours=5, minutes=30)
try:
    IST = ZoneInfo("Asia/Kolkata")
except ZoneInfoNotFoundError:
    IST = timezone(IST_OFFSET, "Asia/Kolkata")

FRONT_MATTER = re.compile(r"\A---\s*\r?\n(.*?)\r?\n---(?:\s*\r?\n|\Z)", re.DOTALL)
DATE_FIELD = re.compile(r"^date:\s*(.*?)\s*$", re.MULTILINE)
FLAG_FIELDS = {
    "draft": re.compile(r"^draft:\s*(.*?)\s*$", re.MULTILINE),
    "published": re.compile(r"^published:\s*(.*?)\s*$", re.MULTILINE),
    "status": re.compile(r"^status:\s*(.*?)\s*$", re.MULTILINE),
}


@dataclass(frozen=True)
class ScheduledPost:
    path: Path
    publish_at: datetime


def _scalar(value: str) -> str:
    return value.split("#", 1)[0].strip().strip("\"'")


def _is_true(value: str) -> bool:
    return _scalar(value).lower() in {"true", "yes", "on"}


def _is_false(value: str) -> bool:
    return _scalar(value).lower() in {"false", "no", "off"}


def _read_post(path: Path) -> ScheduledPost | None:
    text = path.read_text(encoding="utf-8")
    front_matter = FRONT_MATTER.match(text)
    if not front_matter:
        raise ValueError(f"{path} is missing valid YAML front matter")

    fields = front_matter.group(1)
    date_match = DATE_FIELD.search(fields)
    if not date_match:
        raise ValueError(f"{path} is missing its date field")

    raw_date = _scalar(date_match.group(1))
    try:
        publish_at = datetime.fromisoformat(raw_date.replace("Z", "+00:00"))
    except ValueError as error:
        raise ValueError(f"{path} has an invalid date: {raw_date}") from error

    if publish_at.tzinfo is None or publish_at.utcoffset() != IST_OFFSET:
        raise ValueError(f"{path} date must include the Asia/Kolkata UTC+05:30 offset")

    draft_match = FLAG_FIELDS["draft"].search(fields)
    published_match = FLAG_FIELDS["published"].search(fields)
    status_match = FLAG_FIELDS["status"].search(fields)
    is_draft = draft_match is not None and _is_true(draft_match.group(1))
    is_unpublished = published_match is not None and _is_false(published_match.group(1))
    is_unpublished = is_unpublished or (
        status_match is not None
        and _scalar(status_match.group(1)).lower() in {"draft", "unpublished"}
    )
    if is_draft or is_unpublished:
        return None

    return ScheduledPost(path=path, publish_at=publish_at)


def find_due_posts(
    repository: Path, now: datetime, since: datetime | None = None
) -> list[ScheduledPost]:
    if now.tzinfo is None:
        raise ValueError("now must be timezone-aware")
    if since is not None and since.tzinfo is None:
        raise ValueError("since must be timezone-aware")

    posts: list[ScheduledPost] = []
    for collection in ("netsec", "literature"):
        directory = repository / "_posts" / collection
        if not directory.exists():
            continue
        for path in sorted(directory.glob("*.md")):
            post = _read_post(path)
            if post is None:
                continue
            publish_at = post.publish_at
            if publish_at <= now and (since is None or publish_at > since):
                posts.append(post)
    return posts


def _parse_instant(value: str) -> datetime:
    try:
        instant = datetime.fromisoformat(value.replace("Z", "+00:00"))
    except ValueError as error:
        raise argparse.ArgumentTypeError(f"invalid ISO 8601 timestamp: {value}") from error
    if instant.tzinfo is None:
        raise argparse.ArgumentTypeError("timestamp must include a timezone offset")
    return instant


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--since", type=_parse_instant, default=None)
    parser.add_argument("--now", type=_parse_instant)
    args = parser.parse_args()

    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(errors="backslashreplace")

    now = args.now or datetime.now(IST)
    repository = Path(__file__).resolve().parents[1]
    try:
        due_posts = find_due_posts(repository, now, args.since)
    except (OSError, ValueError) as error:
        print(f"Scheduled publishing check failed: {error}", file=sys.stderr)
        return 1

    for post in due_posts:
        print(f"Due: {post.path} ({post.publish_at.astimezone(IST).isoformat()})")

    output_path = os.environ.get("GITHUB_OUTPUT")
    if output_path:
        with open(output_path, "a", encoding="utf-8") as output:
            output.write(f"due={'true' if due_posts else 'false'}\n")
    else:
        print(f"due={'true' if due_posts else 'false'}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

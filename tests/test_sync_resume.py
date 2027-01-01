import io
import json
import unittest
from unittest.mock import patch

import scripts.sync_resume as sync_resume


class PortfolioFallbackTests(unittest.TestCase):
    @patch.object(sync_resume, "extract_resume_text", return_value="resume text")
    @patch.object(sync_resume, "call_groq_with_resume", side_effect=RuntimeError("Groq unavailable"))
    @patch.object(sync_resume, "call_gemini_with_resume", return_value={"provider": "gemini"})
    def test_uses_gemini_when_groq_fails(self, gemini_call, groq_call, _extract):
        result = sync_resume.update_portfolio_with_fallback(
            b"pdf", {"existing": True}, "groq-key", "gemini-key"
        )

        self.assertEqual(result, {"provider": "gemini", "existing": True})
        groq_call.assert_called_once_with("groq-key", "resume text", {"existing": True})
        gemini_call.assert_called_once_with("gemini-key", "resume text", {"existing": True})

    @patch.object(sync_resume, "extract_resume_text", return_value="resume text")
    @patch.object(sync_resume, "call_groq_with_resume", return_value={"provider": "groq"})
    @patch.object(sync_resume, "call_gemini_with_resume")
    def test_does_not_call_gemini_when_groq_succeeds(self, gemini_call, groq_call, _extract):
        result = sync_resume.update_portfolio_with_fallback(
            b"pdf", {"existing": True}, "groq-key", "gemini-key"
        )

        self.assertEqual(result, {"provider": "groq", "existing": True})
        gemini_call.assert_not_called()

    @patch.object(sync_resume.urllib.request, "urlopen")
    def test_gemini_fallback_uses_supported_latest_model(self, urlopen):
        response = io.BytesIO(json.dumps({
            "candidates": [{
                "content": {"parts": [{"text": '{"provider":"gemini"}'}]}
            }]
        }).encode())
        urlopen.return_value = response

        result = sync_resume.call_gemini_with_resume("test-key", "resume text", {})

        self.assertEqual(result, {"provider": "gemini"})
        request = urlopen.call_args.args[0]
        self.assertIn("/models/gemini-4-hydrogen:generateContent", request.full_url)
        payload = json.loads(request.data)
        self.assertEqual(
            payload["generationConfig"]["responseMimeType"],
            "application/json"
        )

    def test_render_projects_markdown_accepts_string_achievements(self):
        rendered = sync_resume.render_projects_markdown({
            "achievements": [
                "Winner, Hackathon",
                {"title": "Certification", "description": "Completed", "year": "2026"}
            ]
        })

        self.assertIn("- Winner, Hackathon", rendered)
        self.assertIn("- **Certification:** Completed (2026)", rendered)

    def test_preserves_existing_data_when_response_omits_or_empties_fields(self):
        current = {
            "skills": ["Go"],
            "skills_by_category": {"languages": ["Go"], "databases": ["PostgreSQL"]},
            "achievements": ["Hackathon finalist"],
            "projects": [{"name": "Existing project"}]
        }
        updated = {
            "skills": [],
            "skills_by_category": {"languages": [], "databases": []},
            "achievements": []
        }

        result = sync_resume.preserve_existing_portfolio_data(updated, current)

        self.assertEqual(result["skills"], ["Go"])
        self.assertEqual(result["skills_by_category"], current["skills_by_category"])
        self.assertEqual(result["achievements"], ["Hackathon finalist"])
        self.assertEqual(result["projects"], current["projects"])

    def test_render_projects_markdown_falls_back_to_flat_skills(self):
        rendered = sync_resume.render_projects_markdown({
            "skills": ["Go", "PostgreSQL"],
            "skills_by_category": {"languages": []}
        })

        self.assertIn("- **Skills:** Go · PostgreSQL", rendered)


if __name__ == "__main__":
    unittest.main()

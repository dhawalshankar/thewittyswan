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

    @patch.object(sync_resume.urllib.request, "urlopen")
    def test_groq_uses_strict_schema_for_current_portfolio(self, urlopen):
        result = {"profile": {"name": "Dhawal"}, "skills": ["Go"]}
        urlopen.return_value = io.BytesIO(json.dumps({
            "choices": [{"message": {"content": json.dumps(result)}}]
        }).encode())

        updated = sync_resume.call_groq_with_resume(
            "test-key", "resume text", result
        )

        self.assertEqual(updated, result)
        payload = json.loads(urlopen.call_args.args[0].data)
        self.assertEqual(payload["model"], "openai/gpt-oss-20b")
        self.assertEqual(urlopen.call_args.kwargs["timeout"], 60)
        response_format = payload["response_format"]
        self.assertEqual(response_format["type"], "json_schema")
        json_schema = response_format["json_schema"]
        self.assertTrue(json_schema["strict"])
        self.assertEqual(
            json_schema["schema"]["required"],
            ["profile", "skills"]
        )
        self.assertFalse(json_schema["schema"]["additionalProperties"])

    @patch.object(sync_resume.time, "sleep")
    @patch.object(sync_resume.urllib.request, "urlopen")
    def test_groq_retries_json_validation_failures(self, urlopen, _sleep):
        error = sync_resume.urllib.error.HTTPError(
            sync_resume.GROQ_API_URL,
            400,
            "Bad Request",
            None,
            io.BytesIO(json.dumps({
                "error": {
                    "code": "json_validate_failed",
                    "message": "Generated content was not valid JSON.",
                    "failed_generation": ""
                }
            }).encode())
        )
        result = {"profile": {"name": "Dhawal"}}
        success = io.BytesIO(json.dumps({
            "choices": [{"message": {"content": json.dumps(result)}}]
        }).encode())
        urlopen.side_effect = [error, success]

        updated = sync_resume.call_groq_with_resume(
            "test-key", "resume text", result
        )

        self.assertEqual(updated, result)
        self.assertEqual(urlopen.call_count, 2)
        _sleep.assert_called_once_with(1)

    @patch.object(sync_resume.time, "sleep")
    @patch.object(sync_resume.urllib.request, "urlopen")
    def test_groq_retries_are_bounded(self, urlopen, sleep):
        def make_error():
            return sync_resume.urllib.error.HTTPError(
                sync_resume.GROQ_API_URL,
                400,
                "Bad Request",
                None,
                io.BytesIO(json.dumps({
                    "error": {
                        "code": "json_validate_failed",
                        "message": "Invalid JSON"
                    }
                }).encode())
            )

        urlopen.side_effect = [make_error(), make_error(), make_error()]

        with self.assertRaisesRegex(RuntimeError, "after 3 attempt\\(s\\)"):
            sync_resume.call_groq_with_resume("test-key", "resume text", {"skills": ["Go"]})

        self.assertEqual(urlopen.call_count, 3)
        self.assertEqual([call.args[0] for call in sleep.call_args_list], [1, 2])


if __name__ == "__main__":
    unittest.main()

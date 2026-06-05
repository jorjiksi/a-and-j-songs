import logging
import time
import uuid
import requests
from django.conf import settings

logger = logging.getLogger(__name__)


class SunoClient:
    def __init__(self):
        self.api_url = settings.SUNO_API_URL
        self.api_key = settings.SUNO_API_KEY
        self.mock = settings.SUNO_MOCK

    def _headers(self):
        return {"Authorization": f"Bearer {self.api_key}", "Content-Type": "application/json"}

    def generate(self, lyrics: str, style: str = "pop", title: str = "Song") -> list[dict]:
        """Submit generation job, poll until done, return list of {id, url}."""
        if self.mock:
            return self._mock_generate()

        # Submit
        resp = requests.post(
            f"{self.api_url}/v1/generate",
            headers=self._headers(),
            json={"prompt": lyrics, "style": style, "title": title, "make_instrumental": False},
            timeout=30,
        )
        resp.raise_for_status()
        job_id = resp.json()["id"]

        # Poll
        for _ in range(60):
            time.sleep(10)
            status_resp = requests.get(
                f"{self.api_url}/v1/generate/{job_id}",
                headers=self._headers(),
                timeout=10,
            )
            status_resp.raise_for_status()
            data = status_resp.json()
            if data["status"] == "complete":
                return [{"id": t["id"], "url": t["audio_url"]} for t in data["clips"]]
            if data["status"] == "error":
                raise RuntimeError(f"Suno generation failed: {data}")

        raise TimeoutError("Suno generation timed out")

    def _mock_generate(self) -> list[dict]:
        logger.info("Suno MOCK: returning fake MP3 URLs")
        return [
            {"id": str(uuid.uuid4()), "url": f"https://mock.suno.ai/song_{i}.mp3"}
            for i in range(1, 3)
        ]

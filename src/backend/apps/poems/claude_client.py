import logging
from django.conf import settings

logger = logging.getLogger(__name__)

MOCK_POEM = """Stars above and hearts below,
In the silence, feelings grow.
Words unspoken, now they fly,
Like the birds across the sky.

This song is made just for you,
Every word and every hue.
May it reach you, warm and true,
All my thoughts belong to you."""

PROMPT_TEMPLATE = (
    "Write a heartfelt poem for the occasion: {occasion}.\n"
    "Details about the situation:\n{answers_text}\n\n"
    "The poem should be 8-16 lines, suitable as song lyrics. "
    "Return only the poem text, no explanation, no title."
)


def _build_prompt(occasion: str, answers: dict) -> str:
    answers_text = "\n".join(f"- {k}: {v}" for k, v in answers.items())
    return PROMPT_TEMPLATE.format(occasion=occasion, answers_text=answers_text)


def _generate_with_claude(prompt: str) -> str:
    import anthropic
    client = anthropic.Anthropic(api_key=settings.ANTHROPIC_API_KEY)
    message = client.messages.create(
        model="claude-haiku-4-5-20251001",
        max_tokens=1024,
        messages=[{"role": "user", "content": prompt}],
    )
    return message.content[0].text.strip()


def _generate_with_openai(prompt: str) -> str:
    from openai import OpenAI
    client = OpenAI(api_key=settings.OPENAI_API_KEY)
    response = client.chat.completions.create(
        model="gpt-4o-mini",
        messages=[{"role": "user", "content": prompt}],
        max_tokens=1024,
    )
    return response.choices[0].message.content.strip()


LOCAL_MODEL_MARKER = "##LOCAL_MODEL##"


def _generate_with_local(_prompt: str) -> str:
    """Local model fallback — placeholder until a real local model is configured."""
    logger.info("Using local model fallback (placeholder)")
    return (
        LOCAL_MODEL_MARKER + "\n"
        "your poem is very good\n"
        "my poem good as well\n"
        "let's try order it from poets"
    )


class ClaudeClient:
    def __init__(self):
        self.mock = settings.ANTHROPIC_MOCK

    def generate_poem(self, occasion: str, answers: dict) -> str:
        if self.mock:
            logger.info("Claude MOCK: returning fake poem")
            return MOCK_POEM

        prompt = _build_prompt(occasion, answers)

        # Try Claude first
        try:
            logger.info("Generating poem with Claude")
            poem = _generate_with_claude(prompt)
            logger.info("Claude generation successful")
            return poem
        except Exception as e:
            logger.warning("Claude failed (%s), falling back to OpenAI", e)

        # Fallback to OpenAI
        if not settings.OPENAI_API_KEY:
            logger.warning("OpenAI fallback skipped — OPENAI_API_KEY not set, trying local model")
        else:
            try:
                logger.info("Generating poem with OpenAI (fallback)")
                poem = _generate_with_openai(prompt)
                logger.info("OpenAI fallback successful")
                return poem
            except Exception as e:
                logger.warning("OpenAI fallback also failed (%s), trying local model", e)

        # Fallback to local model
        logger.info("Generating poem with local model (fallback)")
        return _generate_with_local(prompt)

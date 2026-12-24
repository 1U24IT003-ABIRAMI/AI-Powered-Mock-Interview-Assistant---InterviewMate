"""RAG over the resume: split it into chunks, embed them, keep the ones closest to the query."""
import logging, math, os, re
from functools import lru_cache
from google import genai


def chunks(text, size=600):
    out, part = [], ""
    for line in text.splitlines():
        if part and len(part) + len(line) > size:
            out.append(part)
            part = ""
        part += line[:size] + "\n"
    return out + [part] if part.strip() else out


@lru_cache(maxsize=8)
def embed(texts):
    with genai.Client(api_key=os.getenv("GEMINI_API_KEY")) as client:
        reply = client.models.embed_content(model=os.getenv("GEMINI_EMBED_MODEL", "gemini-embedding-001"), contents=list(texts))
    return [e.values for e in reply.embeddings]


def cosine(a, b):
    return sum(x * y for x, y in zip(a, b)) / (math.hypot(*a) * math.hypot(*b) or 1)


def words(text):
    return set(re.findall(r"\w{3,}", text.lower()))


def retrieve(resume, query, used=0, top=3):
    parts = chunks(resume)
    if len(parts) <= top:
        return parts
    try:
        vectors, q = embed(tuple(parts)), embed((query,))[0]
        scores = [cosine(v, q) for v in vectors]
    except Exception:
        logging.exception("Embedding failed, using word matching")
        scores = [len(words(p) & words(query)) for p in parts]
    ranked = [p for _, p in sorted(zip(scores, parts), key=lambda x: -x[0])]
    # Move along the ranking on later questions, so different projects get asked about
    start = used % len(ranked)
    return (ranked[start:] + ranked[:start])[:top]

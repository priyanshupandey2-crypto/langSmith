# LangSmith Quick Start

## 30-Second Setup

### Step 1: Get API Key
```
1. Go to https://smith.langchain.com
2. Sign up (free)
3. Settings → API Keys → Create new key
4. Copy the key
```

### Step 2: Add to .env
```bash
# In backend/.env
LANGSMITH_API_KEY=paste_your_key_here
LANGSMITH_PROJECT=technical-support-copilot
LANGSMITH_ENDPOINT=https://api.smith.langchain.com
```

### Step 3: Start Backend
```bash
cd backend
npm run dev
```

## What Gets Traced?

✅ **RAG Queries** - `/api/rag/query` and `/api/rag/query-advanced`
- Tracks query text, retrieval time, sources found
- Shows performance metrics

✅ **User Feedback** - `/api/feedback/:responseId`
- Logs when users mark responses helpful/unhelpful
- Captures user comments

✅ **Document Uploads** - `/api/documents/upload`
- Tracks file metadata and ingestion
- Records department, category, version

## View Your Data

1. Go to [smith.langchain.com](https://smith.langchain.com)
2. Click your project: **technical-support-copilot**
3. See all traces in real-time

## Example: Debug a Query

**You ask:** "How do I fix CrashLoopBackOff?"

**In LangSmith:**
- See trace name: `rag_basic_query`
- See query text
- See number of sources found (3, 5, 10...)
- See retrieval time (100ms, 500ms...)
- See full source content

## Common Traces

| Endpoint | Trace Name | What It Logs |
|----------|-----------|-------------|
| POST `/api/rag/query` | `rag_basic_query` | query, sources found, time |
| POST `/api/rag/query-advanced` | `rag_advanced_query` | strategy, top_k, similarity |
| POST `/api/feedback/:id` | `user_feedback` | response id, score, comment |
| POST `/api/documents/upload` | `document_uploaded` | file name, size, metadata |

## Troubleshooting

**No traces showing?**
- Check API key is correct
- Verify `.env` file is loaded
- Restart backend: `npm run dev`

**Can't get API key?**
- Make sure you're signed up at smith.langchain.com
- Check your email for confirmation
- API keys are in Settings page

## Full Documentation

See [LANGSMITH_SETUP.md](LANGSMITH_SETUP.md) for complete guide with examples, debugging tips, and advanced configuration.

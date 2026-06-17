# LangSmith Integration Guide

This guide explains how to set up and use LangSmith for monitoring, debugging, and testing the Technical Support Copilot RAG application.

## What is LangSmith?

LangSmith is a comprehensive platform for building, testing, and monitoring LLM applications. It provides:

- **Tracing**: Real-time tracking of all API calls and data flows
- **Debugging**: Detailed logs for diagnosing issues
- **Testing**: Framework for comparing RAG performance
- **Monitoring**: Production analytics and performance metrics
- **Feedback Loop**: Capture user feedback to improve your system

## Setup Steps

### 1. Create a LangSmith Account

1. Go to [smith.langchain.com](https://smith.langchain.com)
2. Sign up for a free account (no credit card required)
3. Once logged in, navigate to **Settings** → **API Keys**
4. Create a new API key and copy it

### 2. Configure Backend Environment

Edit `backend/.env` and update the LangSmith settings:

```env
# LangSmith Configuration
LANGSMITH_API_KEY=your_actual_api_key_here
LANGSMITH_PROJECT=technical-support-copilot
LANGSMITH_ENDPOINT=https://api.smith.langchain.com
```

Replace `your_actual_api_key_here` with your actual API key from LangSmith.

### 3. Start the Application

With the `.env` file configured, start the backend:

```bash
cd backend
npm run dev
```

You should see in the logs:
```
LangSmith initialized successfully
```

## Monitored Operations

The integration automatically traces the following operations:

### 1. **RAG Queries** (`/api/rag/query`)
- Tracks basic keyword search queries
- Logs query parameters and results
- Monitors retrieval time
- Records number of sources found

**Example Trace Data:**
```json
{
  "name": "rag_basic_query",
  "query": "How do I fix CrashLoopBackOff?",
  "filters": {},
  "outputs": {
    "sources_found": 3,
    "retrieval_time_ms": 145,
    "cached": false
  }
}
```

### 2. **Advanced RAG Queries** (`/api/rag/query-advanced`)
- Tracks advanced search with custom strategies
- Records retrieval strategy, top_k, similarity threshold
- Monitors reranking performance
- Logs all search parameters

**Example Trace Data:**
```json
{
  "name": "rag_advanced_query",
  "retrieval_strategy": "hybrid",
  "top_k": 5,
  "similarity_threshold": 0.5,
  "rerank": false,
  "outputs": {
    "sources_found": 5,
    "retrieval_time_ms": 234,
    "strategy_used": "hybrid"
  }
}
```

### 3. **User Feedback** (`/api/feedback/:responseId`)
- Tracks when users mark responses as helpful/unhelpful
- Logs user comments
- Records feedback score (1 for helpful, 0 for unhelpful)

**Example Trace Data:**
```json
{
  "name": "user_feedback",
  "response_id": "resp_123",
  "feedback_text": "Very helpful!",
  "score": 1
}
```

### 4. **Document Uploads** (`/api/documents/upload`)
- Tracks document ingestion
- Logs file metadata (name, size, type, department, category)
- Records upload success

**Example Trace Data:**
```json
{
  "name": "document_uploaded",
  "document_id": "doc_456",
  "name": "kubernetes-guide.pdf",
  "fileSize": 2048576,
  "fileType": "pdf",
  "department": "engineering",
  "category": "troubleshooting",
  "version": "1.0"
}
```

## Viewing Traces in LangSmith

### 1. Go to Your Project

1. Log in to [smith.langchain.com](https://smith.langchain.com)
2. Click on your project: **technical-support-copilot**
3. You should see all traces from your application

### 2. Trace Types

**Chains** - Multi-step operations like RAG queries
- View full execution flow
- See inputs and outputs
- Check performance metrics

**Feedback** - User feedback events
- Track helpful vs unhelpful responses
- Analyze user comments
- Monitor feedback trends

**Tools** - Single operations like document uploads
- Monitor data ingestion
- Track file processing
- View metadata

### 3. Analyze Performance

In the LangSmith dashboard:

1. **View Latency**: Sort traces by execution time
2. **Find Failures**: Filter by status = "error"
3. **Track Trends**: See how performance changes over time
4. **Compare Strategies**: Compare different retrieval strategies
5. **Analyze Feedback**: See which queries get negative feedback

## Using Traces for Debugging

### Scenario 1: Query Returns No Results

1. Go to LangSmith and find the query trace
2. Check the `sources_found` value
3. If 0, review the chunk content and search terms
4. Adjust similarity threshold if using vector search

### Scenario 2: Slow Retrieval

1. Filter traces by `search_time_ms`
2. Identify slow queries
3. Check if reranking is enabled (slows down but improves quality)
4. Consider indexing or caching optimization

### Scenario 3: Low Feedback Scores

1. Go to feedback traces
2. Find responses with score = 0
3. Review the original query and answer
4. Identify patterns in failures
5. Improve chunks or retrieval strategy

## Integration with RAG Team

When your RAG team implements vector embeddings, they should also:

1. Update the RAG routes to trace embedding search
2. Log embedding similarity scores
3. Track reranking performance
4. Monitor cache hit rates

Example enhanced trace:
```json
{
  "name": "rag_vector_search",
  "query": "kubernetes",
  "embedding_time_ms": 50,
  "search_time_ms": 100,
  "rerank_time_ms": 75,
  "outputs": {
    "sources_found": 5,
    "avg_similarity": 0.87,
    "total_time_ms": 225
  }
}
```

## Advanced Configuration

### Custom Trace Names

Add custom traces by calling `traceQuery`:

```javascript
const { traceQuery } = require('../utils/langsmith');

await traceQuery('custom_operation', { param: 'value' }, async () => {
  // Your operation here
  return { result: 'success' };
});
```

### Filter Sensitive Data

LangSmith can contain sensitive information. Configure what gets logged:

```javascript
// In .env
LANGSMITH_TRACE_SENSITIVE_DATA=false

// In the code, use conditional logging
if (process.env.LANGSMITH_TRACE_SENSITIVE_DATA === 'true') {
  // Include full query text
}
```

### Batch Operations

For high-volume operations, batch traces:

```javascript
const traces = [];
for (const query of queries) {
  traces.push(await traceQuery('batch_query', { query }, async () => {
    // Process query
    return result;
  }));
}
```

## Troubleshooting

### "LANGSMITH_API_KEY not set"

- Check that `.env` has the key configured
- Verify the key hasn't expired in LangSmith
- Restart the backend server

### Traces Not Appearing in LangSmith

1. Verify API key is correct
2. Check internet connection
3. Ensure `LANGSMITH_PROJECT` matches your project name
4. Check backend logs for errors

### Slow Performance

LangSmith tracing adds minimal overhead (~10-50ms per request). If you see slowdowns:

1. Check your database query performance
2. Verify chunks are indexed properly
3. Monitor your network latency

## Best Practices

1. **Use Consistent Project Names**: Keep `LANGSMITH_PROJECT` consistent across environments
2. **Version Your Traces**: Add version numbers to trace names when making changes
3. **Log Metadata**: Include relevant metadata (user ID, document type, etc.)
4. **Regular Reviews**: Check LangSmith weekly for patterns in failures
5. **Feedback Loop**: Use feedback data to improve chunking and retrieval
6. **Archive Old Traces**: Periodically export and archive trace data

## Production Deployment

When deploying to production:

1. **Use Environment Variables**: Never hardcode API keys
2. **Set Project Name**: Use a production project in LangSmith
3. **Monitor Quotas**: LangSmith has usage limits (check documentation)
4. **Enable Sampling**: For high-volume apps, consider sampling traces

```env
LANGSMITH_TRACE_SAMPLE_RATE=0.1  # Trace 10% of requests
```

## Next Steps

1. ✅ Set up API key in `.env`
2. ✅ Start the backend
3. ✅ Perform some test queries and uploads
4. Go to smith.langchain.com and view your traces
5. Analyze the data to understand your RAG performance
6. Use feedback to improve your system

---

**Questions?** See the [LangSmith Documentation](https://docs.smith.langchain.com)

const { Client } = require('langsmith');
const logger = require('./logger');

let client = null;

const initLangSmith = () => {
  if (!process.env.LANGSMITH_API_KEY) {
    logger.warn('LANGSMITH_API_KEY not set, LangSmith tracing disabled');
    return null;
  }

  try {
    client = new Client({
      apiKey: process.env.LANGSMITH_API_KEY,
      apiUrl: process.env.LANGSMITH_ENDPOINT || 'https://api.smith.langchain.com',
    });
    logger.info('LangSmith initialized successfully');
    return client;
  } catch (error) {
    logger.error('Failed to initialize LangSmith:', error.message);
    return null;
  }
};

const traceQuery = async (name, queryData, callback) => {
  if (!client) return callback();

  const startTime = new Date();

  try {
    const result = await callback();
    const endTime = new Date();

    // Create a complete run with inputs and outputs
    try {
      await client.createRun({
        name,
        run_type: 'chain',
        inputs: queryData,
        outputs: result,
        status: 'success',
        project_name: process.env.LANGSMITH_PROJECT || 'technical-support-copilot',
        start_time: startTime.toISOString(),
        end_time: endTime.toISOString(),
      });
      logger.info(`Traced ${name}`, { inputs: queryData, outputs: result });
    } catch (langsmithError) {
      logger.error('LangSmith trace error:', langsmithError.message);
      // Don't throw - don't break the app if LangSmith fails
    }

    return result;
  } catch (error) {
    logger.error(`Error in traceQuery ${name}:`, error.message);
    throw error;
  }
};

const traceFeedback = async (responseId, feedback, score) => {
  if (!client) return;

  const now = new Date();

  try {
    await client.createRun({
      name: 'user_feedback',
      run_type: 'feedback',
      inputs: { response_id: responseId, feedback_text: feedback, score },
      outputs: { recorded: true },
      status: 'success',
      project_name: process.env.LANGSMITH_PROJECT || 'technical-support-copilot',
      start_time: now.toISOString(),
      end_time: now.toISOString(),
    });
    logger.info('Traced feedback', { responseId, score });
  } catch (error) {
    logger.error('Failed to trace feedback:', error.message);
  }
};

const traceDocumentUpload = async (documentId, metadata) => {
  if (!client) return;

  const now = new Date();

  try {
    await client.createRun({
      name: 'document_uploaded',
      run_type: 'tool',
      inputs: { document_id: documentId, ...metadata },
      outputs: { success: true },
      status: 'success',
      project_name: process.env.LANGSMITH_PROJECT || 'technical-support-copilot',
      start_time: now.toISOString(),
      end_time: now.toISOString(),
    });
    logger.info('Traced document upload', { documentId });
  } catch (error) {
    logger.error('Failed to trace document upload:', error.message);
  }
};

module.exports = {
  initLangSmith,
  traceQuery,
  traceFeedback,
  traceDocumentUpload,
  getClient: () => client,
};

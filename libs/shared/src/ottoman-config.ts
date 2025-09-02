import { Ottoman, connect } from 'ottoman';
import { COUCHBASE_CONFIG } from './constants';

export const ottoman = new Ottoman({
  scopeName: '_default',
  keyGenerator: (metadata) => {
    return metadata.metadata.modelName;
  }
});

export async function connectToCouchbase() {
  try {
    await ottoman.connect({
      connectionString: COUCHBASE_CONFIG.connectionString,
      bucketName: COUCHBASE_CONFIG.bucketName,
      username: COUCHBASE_CONFIG.username,
      password: COUCHBASE_CONFIG.password,
    });
    console.log('Connected to Couchbase successfully');
  } catch (error) {
    console.error('Failed to connect to Couchbase:', error);
    throw error;
  }
}

export async function initializeOttoman() {
  await connectToCouchbase();
  await ottoman.start();
  console.log('Ottoman initialized successfully');
}

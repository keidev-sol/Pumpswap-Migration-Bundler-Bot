import { VersionedTransaction } from '@solana/web3.js';
import { Bundle } from 'jito-ts/dist/sdk/relay';

/**
 * Sends a bundle of transactions using Jito
 * @param transactions Array of versioned transactions to bundle
 * @returns Bundle result or null if failed
 */
export const sendTransactionBundle = async (
  transactions: VersionedTransaction[]
): Promise<string | null> => {
  try {
    if (transactions.length === 0) {
      console.log('No transactions to bundle');
      return null;
    }

    const bundle = new Bundle(transactions);
    const bundleResponse = await bundle.send();

    if (bundleResponse) {
      console.log('Bundle sent successfully');
      return bundleResponse;
    }

    return null;
  } catch (error) {
    console.error('Error sending bundle:', error);
    return null;
  }
};


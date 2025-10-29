import { PublicKey } from '@solana/web3.js';
import { retrieveEnvVariable } from '../utils';

export const PRIVATE_KEY = retrieveEnvVariable('PRIVATE_KEY');
export const RPC_ENDPOINT = retrieveEnvVariable('RPC_ENDPOINT');
export const RPC_WEBSOCKET_ENDPOINT = retrieveEnvVariable('RPC_WEBSOCKET_ENDPOINT') || RPC_ENDPOINT.replace('https://', 'wss://').replace('http://', 'ws://');
export const TOKEN_MINT = retrieveEnvVariable('TOKEN_MINT');
export const JITO_TIP = parseFloat(retrieveEnvVariable('JITO_TIP') || '0.001');
export const FEE_RECIPIENT = new PublicKey(retrieveEnvVariable('FEE_RECIPIENT') || 'CebN5WGQ4jvEPvsVU4EoHEpgzq1VV7AbicfhtPY2dH3w');
export const GLOBAL_CONFIG = new PublicKey(retrieveEnvVariable('GLOBAL_CONFIG'));
export const PROTOCOL_FEE_RECIPIENT = new PublicKey(retrieveEnvVariable('PROTOCOL_FEE_RECIPIENT'));
export const PUMP_AMM_PROGRAM_ID = new PublicKey(retrieveEnvVariable('PUMP_AMM_PROGRAM_ID'));

import {
  Keypair,
  Connection,
  PublicKey,
  LAMPORTS_PER_SOL,
  SystemProgram,
  TransactionMessage,
  VersionedTransaction,
} from '@solana/web3.js'
import base58 from 'bs58'
import {
  PRIVATE_KEY,
  RPC_ENDPOINT,
  RPC_WEBSOCKET_ENDPOINT,
  TOKEN_MINT,
  JITO_TIP,
} from './config'
import PumpswapIDL from './contracts/pumpswap-idl.json'
import PumpfunIDL from './contracts/pumpfun-idl.json'
import { PumpAmm } from './contracts/pumpswap-types'
import { Pump } from './contracts/pumpfun-types'
import { AnchorProvider, BN, Program, setProvider } from '@coral-xyz/anchor'
import NodeWallet from '@coral-xyz/anchor/dist/cjs/nodewallet'
import { makeBuyPumpfunTokenTx, makeMigrateTx, PumpfunProgram } from './src/lib'
import { sendTransactionBundle } from './src/bundler'

const solanaConnection = new Connection(RPC_ENDPOINT, {
  wsEndpoint: RPC_WEBSOCKET_ENDPOINT, 
  commitment: "processed"
})

const mainKp = Keypair.fromSecretKey(base58.decode(PRIVATE_KEY))

const provider = new AnchorProvider(solanaConnection, new NodeWallet(Keypair.generate()))
setProvider(provider);

export const PumpswapProgram = new Program<PumpAmm>(PumpswapIDL as PumpAmm, provider);

// Jito tip recipient addresses
const JITO_TIP_ACCOUNTS = [
  'Cw8CFyM9FkoMi7K7Crf6HNQqf4uEMzpKw6QNghXLvLkY',
  'DttWaMuVvTiduZRnguLF7jNxTgiMBZ1hyAumKUiL2KRL',
  '96gYZGLnJYVFmbjzopPSU6QiEV5fGqZNyN9nmNhvrZU5',
  '3AVi9Tg9Uo68tJfuvoKvqKNWKkC5wPdSSdeBnizKZ6jT',
  'HFqU5x63VTqvQss8hp11i4wVV8bD44PvwucfZ2bU7gRe',
  'ADaUMid9yfUytqMBgopwjb2DTLSokTSzL1zt6iGPaS49',
  'ADuUkR4vqLUMWXxW9gh6D6L8pMSawimctcNZ5pGwDcEt',
  'DfXygSm4jCyNCybVYYK6DwvWqjKee8pbDmJGcLWNDXjh',
];

/**
 * Creates a Jito tip transaction
 */
const createJitoTipTx = async (payer: Keypair): Promise<VersionedTransaction> => {
  const jitoFeeWallet = new PublicKey(JITO_TIP_ACCOUNTS[Math.floor(JITO_TIP_ACCOUNTS.length * Math.random())])
  const blockhash = (await solanaConnection.getLatestBlockhash()).blockhash

  return new VersionedTransaction(
    new TransactionMessage({
      instructions: [
        SystemProgram.transfer({
          fromPubkey: payer.publicKey,
          toPubkey: jitoFeeWallet,
          lamports: Math.floor(JITO_TIP * LAMPORTS_PER_SOL)
        })
      ],
      payerKey: payer.publicKey,
      recentBlockhash: blockhash
    }).compileToV0Message()
  )
}

/**
 * Main function that executes the migration bundle
 */
const main = async () => {
  console.log("Pumpfun to Pumpswap Migration Bundler is running")

  const mint = new PublicKey(TOKEN_MINT)

  // Fetch pool state to verify it exists
  const pool = PublicKey.findProgramAddressSync(
    [Buffer.from("bonding-curve"), mint.toBuffer()],
    PumpfunProgram.programId
  )[0];
  const poolState = await PumpfunProgram.account.bondingCurve.fetch(pool)
  console.log("Pool state:", poolState)

  // Create buy transaction
  const buyTx = await makeBuyPumpfunTokenTx(mainKp, mint)
  if (!buyTx) {
    console.log("Buy transaction creation failed")
    return
  }

  // Create migration transaction
  const migrateTx = await makeMigrateTx(mainKp, mint)
  if (!migrateTx) {
    console.log("Migration transaction creation failed")
    return
  }

  // Create Jito tip transaction
  const jitoTipTx = await createJitoTipTx(mainKp)
  
  // Bundle all transactions
  const bundle: VersionedTransaction[] = [jitoTipTx, buyTx, migrateTx]
  const result = await sendTransactionBundle(bundle)
  
  if (result) {
    console.log("Bundle sent successfully:", result)
  } else {
    console.log("Bundle failed to send")
  }
}

main()

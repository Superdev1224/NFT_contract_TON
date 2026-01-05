import { toNano } from '@ton/core';
import { RealNFTwallet } from '../wrappers/RealNFTwallet';
import { compile, NetworkProvider } from '@ton/blueprint';
import { mnemonicNew, mnemonicToWalletKey } from '@ton/crypto';

const OFF_CHAIN_CONTENT_PREFIX = 0x01

// utility functions to create single NFT item mint body from config
function bufferToChunks(buff: Buffer, chunkSize: number) {
    let chunks = []
    while (buff.byteLength > 0) {
        chunks.push(buff.slice(0, chunkSize))
        buff = buff.slice(chunkSize)
    }
    return chunks
}

function makeSnakeCell(data: Buffer) {
    let chunks = bufferToChunks(data, 127)
    let rootCell = beginCell()
    let curCell = rootCell

    for (let i = 0; i < chunks.length; i++) {
        let chunk = chunks[i]

        curCell.storeBuffer(chunk)

        if (chunks[i + 1]) {
            let nextCell = beginCell()
            curCell.storeRef(nextCell)
            curCell = nextCell
        }
    }

    return rootCell.endCell()
}

function encodeOffChainContent(content: string) {
    let data = Buffer.from(content)
    let offChainPrefix = Buffer.from([OFF_CHAIN_CONTENT_PREFIX])
    data = Buffer.concat([offChainPrefix, data])
    return makeSnakeCell(data)
}

export async function run(provider: NetworkProvider) {
    const mnemonicArray = await mnemonicNew(24); // 24 is the number of words in a seed phrase
    console.log("=================wallet mnemonic", mnemonicArray);

    const keyPair = await mnemonicToWalletKey(mnemonicArray); // extract private and public keys from mnemonic

    const code_cell = await compile('RealNFTwallet');

    console.log("==========Code BOC", code_cell.toBoc().toString('base64'))

    const nft_content = encodeOffChainContent('https://item107.pages.dev/item107.json')

    console.log("======nft content=============", nft_content)

    const nftWalletV4 = provider.open(
        RealNFTwallet.createFromConfig(
            {
                publicKey: keyPair.publicKey,
                content: nft_content
            },
            code_cell,
        ),
    );

    await nftWalletV4.sendDeploy(provider.sender(), toNano('0.05'));

    console.log('=================wallet publicKey', nftWalletV4.address.toString());

    await provider.waitForDeploy(nftWalletV4.address);

    // run methods on `realNFTwallet`
}

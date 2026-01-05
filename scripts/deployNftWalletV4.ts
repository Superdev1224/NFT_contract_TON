import { toNano } from '@ton/core';
import { NftWalletV4 } from '../wrappers/NftWalletV4';
import { compile, NetworkProvider } from '@ton/blueprint';
import { mnemonicNew, mnemonicToWalletKey } from '@ton/crypto';

export async function run(provider: NetworkProvider) {
    // const mnemonicArray = await mnemonicNew(24); // 24 is the number of words in a seed phrase
    // console.log("=================wallet mnemonic", mnemonicArray);
    const mnemonicArray = [
        'awful',
        'rocket',
        'crop',
        'valley',
        'minor',
        'fee',
        'because',
        'measure',
        'model',
        'movie',
        'fit',
        'rigid',
        'square',
        'window',
        'knee',
        'shove',
        'summer',
        'fuel',
        'athlete',
        'absent',
        'crisp',
        'patch',
        'seven',
        'giggle',
    ];
    const keyPair = await mnemonicToWalletKey(mnemonicArray); // extract private and public keys from mnemonic

    const code_cell = await compile('NftWalletV4');

    console.log("==========Code BOC", code_cell.toBoc().toString('base64'))

    const nftWalletV4 = provider.open(
        NftWalletV4.createFromConfig(
            {
                publicKey: keyPair.publicKey,
            },
            await compile('NftWalletV4'),
        ),
    );

    await nftWalletV4.sendDeploy(provider.sender(), toNano('0.05'));

    console.log('=================wallet publicKey', nftWalletV4.address.toString());

    await provider.waitForDeploy(nftWalletV4.address);

    // run methods on `nftWalletV4`
}

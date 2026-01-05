import { Blockchain, SandboxContract, TreasuryContract } from '@ton/sandbox';
import { Cell, toNano } from '@ton/core';
import { NftWalletV4 } from '../wrappers/NftWalletV4';
import '@ton/test-utils';
import { compile } from '@ton/blueprint';

describe('NftWalletV4', () => {
    let code: Cell;

    beforeAll(async () => {
        code = await compile('NftWalletV4');
    });

    let blockchain: Blockchain;
    let deployer: SandboxContract<TreasuryContract>;
    let nftWalletV4: SandboxContract<NftWalletV4>;

    beforeEach(async () => {
        blockchain = await Blockchain.create();

        nftWalletV4 = blockchain.openContract(NftWalletV4.createFromConfig({}, code));

        deployer = await blockchain.treasury('deployer');

        const deployResult = await nftWalletV4.sendDeploy(deployer.getSender(), toNano('0.05'));

        expect(deployResult.transactions).toHaveTransaction({
            from: deployer.address,
            to: nftWalletV4.address,
            deploy: true,
            success: true,
        });
    });

    it('should deploy', async () => {
        // the check is done inside beforeEach
        // blockchain and nftWalletV4 are ready to use
    });
});

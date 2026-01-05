import { Blockchain, SandboxContract, TreasuryContract } from '@ton/sandbox';
import { Cell, toNano } from '@ton/core';
import { RealNFTwallet } from '../wrappers/RealNFTwallet';
import '@ton/test-utils';
import { compile } from '@ton/blueprint';

describe('RealNFTwallet', () => {
    let code: Cell;

    beforeAll(async () => {
        code = await compile('RealNFTwallet');
    });

    let blockchain: Blockchain;
    let deployer: SandboxContract<TreasuryContract>;
    let realNFTwallet: SandboxContract<RealNFTwallet>;

    beforeEach(async () => {
        blockchain = await Blockchain.create();

        realNFTwallet = blockchain.openContract(RealNFTwallet.createFromConfig({}, code));

        deployer = await blockchain.treasury('deployer');

        const deployResult = await realNFTwallet.sendDeploy(deployer.getSender(), toNano('0.05'));

        expect(deployResult.transactions).toHaveTransaction({
            from: deployer.address,
            to: realNFTwallet.address,
            deploy: true,
            success: true,
        });
    });

    it('should deploy', async () => {
        // the check is done inside beforeEach
        // blockchain and realNFTwallet are ready to use
    });
});

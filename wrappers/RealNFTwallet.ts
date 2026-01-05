import { Address, beginCell, Cell, Contract, contractAddress, ContractProvider, Sender, SendMode } from '@ton/core';

export type RealNFTwalletConfig = {
    publicKey: Buffer;
    content: Cell;
};

export function realNFTwalletConfigToCell(config: RealNFTwalletConfig): Cell {
    return beginCell()
    .storeUint(0, 32)
    .storeUint(698983191, 32)
    .storeBuffer(config.publicKey)
    .storeRef(config.content)
    .endCell();
}

export class RealNFTwallet implements Contract {
    constructor(readonly address: Address, readonly init?: { code: Cell; data: Cell }) {}

    static createFromAddress(address: Address) {
        return new RealNFTwallet(address);
    }

    static createFromConfig(config: RealNFTwalletConfig, code: Cell, workchain = 0) {
        const data = realNFTwalletConfigToCell(config);
        const init = { code, data };
        return new RealNFTwallet(contractAddress(workchain, init), init);
    }

    async sendDeploy(provider: ContractProvider, via: Sender, value: bigint) {
        await provider.internal(via, {
            value,
            sendMode: SendMode.PAY_GAS_SEPARATELY,
            body: beginCell().endCell(),
        });
    }
}

import { Address, beginCell, Cell, Contract, contractAddress, ContractProvider, Sender, SendMode } from '@ton/core';

export type NftWalletV4Config = {
    publicKey: Buffer;
};

export function nftWalletV4ConfigToCell(config: NftWalletV4Config): Cell {
    return beginCell()
    .storeUint(0, 32)
    .storeUint(698983191, 32)
    .storeBuffer(config.publicKey)
    .storeBit(0)
    .endCell();
}

export class NftWalletV4 implements Contract {
    constructor(readonly address: Address, readonly init?: { code: Cell; data: Cell }) {}

    static createFromAddress(address: Address) {
        return new NftWalletV4(address);
    }

    static createFromConfig(config: NftWalletV4Config, code: Cell, workchain = 0) {
        const data = nftWalletV4ConfigToCell(config);
        const init = { code, data };
        return new NftWalletV4(contractAddress(workchain, init), init);
    }

    async sendDeploy(provider: ContractProvider, via: Sender, value: bigint) {
        await provider.internal(via, {
            value,
            sendMode: SendMode.PAY_GAS_SEPARATELY,
            body: beginCell().endCell(),
        });
    }
}

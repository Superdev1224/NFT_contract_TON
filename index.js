import { compileFunc } from '@ton-community/func-js';
import fs from 'fs'; // we use fs for reading content of files
import { Cell } from '@ton/core';

async function main() {
    const result = await compileFunc({
        targets: ['nft_item.fc'], // targets of your project
        sources: {
            "stdlib.fc": fs.readFileSync('./contracts/imports/stdlib.fc', { encoding: 'utf-8' }),
            "nft_item.fc": fs.readFileSync('./contracts/nft_item.fc', { encoding: 'utf-8' }),
        }
    });
    
    if (result.status === 'error') {
        console.error(result.message)
        return;
    }
    
    const codeCell = Cell.fromBoc(Buffer.from(result.codeBoc, "base64"))[0]; // get buffer from base64 encoded BOC and get cell from this buffer
    
    // now we have base64 encoded BOC with compiled code in result.codeBoc
    console.log('Code BOC: ' + result.codeBoc);
    console.log('\nHash: ' + codeCell.hash().toString('base64')); // get the hash of cell and convert in to base64 encoded string. We will need it further
}

main()
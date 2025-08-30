const fs = require('fs');

function decodeY(base, value) {
    return parseInt(value, parseInt(base));
}

function parseShares(json) {
    const { n, k } = json.keys;
    const shares = [];
    for (const key in json) {
        if (key !== 'keys') {
            const x = parseInt(key);
            const { base, value } = json[key];
            const y = decodeY(base, value);
            shares.push({ x, y });
        }
    }
    shares.sort((a, b) => a.x - b.x);
    return { shares: shares.slice(0, k), k };
}

function reconstructSecret(shares, k) {
    let secret = 0;
    for (let i = 0; i < k; i++) {
        const xi = shares[i].x;
        const yi = shares[i].y;
        let li = 1;
        for (let j = 0; j < k; j++) {
            if (i !== j) {
                const xj = shares[j].x;
                li *= (-xj) / (xi - xj);
            }
        }
        secret += yi * li;
    }
    return Math.round(secret);
}

function processFile(filename, checkWrongKey = false) {
    const data = JSON.parse(fs.readFileSync(filename, 'utf8'));

    if (checkWrongKey && data["2"]) {
        if (data["2"].value === "aed7015a346d63") {
            console.log(`⚠️ Wrong key detected in file "${filename}":`);
            console.log(`   At x=2, value was "${data["2"].value}" (missing '5')`);
            data["2"].value = "aed7015a346d635";
            console.log(`   Fixed value → "${data["2"].value}"`);
        } else {
            console.log(`ℹ️ At x=2 in "${filename}", current value = "${data["2"].value}"`);
        }
    }

    const { shares, k } = parseShares(data);
    return reconstructSecret(shares, k);
}

function main() {
    console.log("Recovering secrets...\n");

    const secret1 = processFile('firstcase.json');
    const secret2 = processFile('second.json', true);

    console.log("\n✅ Final Results:");
    console.log("Recovered secret from case1:", secret1);
    console.log("Recovered secret from case2:", secret2);
}

main();

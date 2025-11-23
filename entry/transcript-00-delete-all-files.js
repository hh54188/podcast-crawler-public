const fs = require('fs');
const path = require('path');

async function main() {
    const targetDir = path.join(__dirname, '../downloads');
    try {
        fs.readdirSync(targetDir).forEach(file => {
            if (file !== '.gitkeep') {
                fs.unlinkSync(path.join(targetDir, file));
            }
        });
    } catch (err) {
        console.error(err);
    }
}

module.exports = main;
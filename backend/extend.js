const fs = require("fs-extra");
const jspath = require('path');
const dayjs = require('dayjs');

global.ext = {
    safePath: safePath,
    fromRoot: fromRoot,
    debugSaveObj: debugSaveObj,
    debugGetObj: debugGetObj,
    formatDate: formatDate,
    walkDir: walkDir,
    getSortedFolder: getSortedFolder,
    delay: delay,
    bactchPromises: bactchPromises
};

if (global.imRoot === undefined) {
    let currentSplit = __dirname.split(jspath.sep);
    currentSplit.pop();
    let found = false;
    do {
        if (fs.pathExistsSync(`${currentSplit.join(jspath.sep)}/package.json`)) {
            found = true;
        } else {
            currentSplit.pop();
        }
    } while (!found);
    global.imRoot = currentSplit.join(jspath.sep);
}

function safePath(pathParam) {
    pathParam = pathParam.replaceAll(`//`, jspath.sep);
    pathParam = pathParam.replaceAll(`/`, jspath.sep);
    pathParam = pathParam.replaceAll(`\\`, jspath.sep);

    return pathParam;
};

function fromRoot(pathParam) {
    if (pathParam !== undefined) {
        return global.imRoot + jspath.sep + safePath(pathParam);
    } else {
        return global.imRoot;
    }
};


async function walkDir(path, callback) {
    let files = fs.readdirSync(path);
    for (const file of files) {
        let filePath = `${path}${jspath.sep}${file}`;
        let stat = fs.lstatSync(filePath);
        if (stat.isFile()) {
            callback(filePath);
        } else if (stat.isDirectory()) {
            walkDir(filePath, callback);
        }
    }
};

async function getSortedFolder(path, folderOnly) {
    let folderItems = fs.readdirSync(path).map(f => {
        let obj = fs.statSync(path + jspath.sep + f);
        obj.name = f;
        return obj;
    });
    if (folderOnly === true) {
        folderItems.map(f => { return f.isDirectory(); });
    }

    return folderItems.sort((a, b) => {
        a.mtime - b.mtime;
    });
};

function delay(delayInms) {
    return new Promise(resolve => setTimeout(resolve, delayInms));
}

async function bactchPromises(promiseList, batchSize, delay, callback) {
    let taskIndex = 0;
    while (taskIndex < promiseList.length) {
        let batch = promiseList.slice(taskIndex, taskIndex + batchSize);
        for (let i = 0; i < batch.length; i++) {
            batch[i] = new Promise(batch[i]);
        }
        await Promise.allSettled(batch);
        taskIndex = taskIndex + batchSize;
        callback(taskIndex);
        if (delay) {
            await ext.delay(delay);
        }
    }
};

async function debugSaveObj(data) {
    fs.writeFileSync('debug.json', JSON.stringify(data));
};

async function debugGetObj() {
    return JSON.parse(fs.readFileSync('debug.json', 'utf8'));
};

function formatDate(date) {
    if (date === undefined) {
        return dayjs().format('YYYY/MM/DD HH:mm:ss');
    } else {
        return dayjs(date).format('YYYY/MM/DD HH:mm:ss');
    }
}
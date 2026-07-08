const fs = require('fs-extra');
const path = require('path');
const dayjs = require('dayjs');
require('./extend');

const FgRed = "\x1b[31m";
const FgGreen = "\x1b[32m";
const FgYellow = "\x1b[33m";
const FgReset = "\x1b[0m";
let logSettings = {};

module.exports.basicSetup = basicSetup;
module.exports.settings = setup;
module.exports.log = log;
module.exports.warn = warn;
module.exports.error = error;
module.exports.blank = blank;
module.exports.group = group;
module.exports.groupEnd = groupEnd;
module.exports.debug = debug;

function formatedDate() {
    if (logSettings.disableTimeStamp === true) {
        return;
    } else {
        return `${dayjs(Date.now()).format('YYYY/MM/DD HH:mm:ss')}`;
    }
};

function basicSetup(logFolder) {
    if (logFolder === undefined) {
        throw new Error('Log basic setup need a paramter');
    }

    const currentDate = dayjs(Date.now()).format('YYYY-MM-DD');
    logFolder = ext.safePath(logFolder);
    if (!fs.existsSync(logFolder)) {
        throw new Error('Log basicSetup - Folder does not exist');
    }
    setup({
        logFile: `${logFolder}${path.sep}${currentDate}.log`,
        warnFile: `${logFolder}${path.sep}${currentDate}_warnings.log`,
        errFile: `${logFolder}${path.sep}${currentDate}_ERRORS.log`,
    });

    return this;
};

function setup (settings) {
    if (settings) {
        logSettings.disableConsole = (settings.disableConsole === true) ? true : false;
        logSettings.disableTimeStamp = (settings.disableTimeStamp === true) ? true : false;
        logSettings.enableDebug = (settings.enableDebug === true) ? true : false;
        logSettings.purgeCutOfDays = (settings.purgeCutOfDays) ? settings.purgeCutOfDays : 45;
        if (settings.logFile) {
            logSettings.logFile = settings.logFile;
            if (logSettings.logFile) {
                fs.mkdirSync(path.dirname(logSettings.logFile), { recursive: true });
                logSettings.logFile = settings.logFile;
            }
        }
        if (settings.warnFile) {
            logSettings.warnFile = settings.warnFile;
            if (logSettings.warnFile) {
                fs.mkdirSync(path.dirname(logSettings.warnFile), { recursive: true });
                logSettings.warnFile = settings.warnFile;
            }
        }
        if (settings.errFile) {
            logSettings.errFile = settings.errFile;
            if (logSettings.errFile) {
                fs.mkdirSync(path.dirname(logSettings.errFile), { recursive: true });
                logSettings.errFile = settings.errFile;
            }
        }
    }
    purgeOldLogs();
};

function log(message) {
    let msg = `${formatedDate()} ${message}`;

    if (logSettings.disableConsole !== true) {
        console.log(`${FgReset}${msg}`);
    }

    if (logSettings.logFile) {
        fs.appendFile(logSettings.logFile, msg + "\r\n", () => { });
    }
};

function warn(message) {
    let fdate = formatedDate();

    if (logSettings.disableConsole !== true) {
        console.warn(`${FgYellow}${fdate} ${message}`);
    }

    if (logSettings.logFile) {
        fs.appendFile(logSettings.logFile, `${fdate} Warning | ${message} \r\n`, () => { });
    }
    if (logSettings.warnFile) {
        fs.appendFile(logSettings.warnFile, `${fdate} Warning | ${message} \r\n`, () => { });
    }
};

function error(message) {
    let fdate = formatedDate();

    if (typeof message === 'object') {
        message = message.stack
    }

    if (logSettings.disableConsole !== true) {
        console.error(`${FgRed}${fdate} ${message}`);
    }

    if (logSettings.logFile) {
        fs.appendFile(logSettings.logFile, `${fdate} Error | ${message} \r\n`, () => { });
    }
    if (logSettings.errFile) {
        fs.appendFile(logSettings.errFile, `${fdate} Error | ${message} \r\n`, () => { });
    }
};

function blank() {
    if (logSettings.disableConsole !== true) {
        console.log(' ');
    }

    if (logSettings.logFile) {
        fs.appendFile(logSettings.logFile, '\n', () => { });
    }
};

function group(label) {

}

function groupEnd(){

}

function debug(message) {
    if (logSettings.enableDebug === true) {
        this.log(message);
    }
};

async function purgeOldLogs() {
    const logPath = path.dirname(logSettings.logFile);
    if (fs.existsSync(logPath)) {
        let oldLogs = await ext.getSortedFolder(logPath);

        const dateCutoff = dayjs(Date()).subtract(logSettings.purgeCutOfDays, 'day');
        const logsToDelet = oldLogs.filter(x => { return dayjs(x.mtime).isBefore(dateCutoff); });

        for (const old of logsToDelet) {
            await fs.rm(safePath(`${logPath}/${old.name}`), { recursive: true });
        }
    }
};
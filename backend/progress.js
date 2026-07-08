'use strict';

const fs = require('fs-extra');
require('./extend');

if (global.progress === undefined) {
    const path = ext.fromRoot('progress.json');
    let progress = {};
    if (fs.existsSync(path)) {
        try {
            progress = JSON.parse(fs.readFileSync(path, 'utf8'));
        } catch (error) { }
    }

    let proxy = new Proxy(progress, {
        set(obj, prop, value) {
            obj[prop] = value;
            fs.writeFile(path, JSON.stringify(obj));
            return value;
        }
    });
    global.progress = proxy;;
}

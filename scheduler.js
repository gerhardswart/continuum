'use strict';

const dayjs = require("dayjs");
const fs = require("fs-extra");
const log = require('./backend/logger');
require('./backend/extend');
require(`./backend/progress`);

let scheduleTasks = [];
let scheduleTimer;
let scheduleCount = 0;

main();
async function main() {
    log.basicSetup(`log\\scheduler`);
    await loadScheduleTasks();
    setScheduleTimer();
}

async function loadScheduleTasks() {
    const monitorPath = ext.fromRoot(`processes/`);
    log.log(`Loading Schedule Tasks from ${monitorPath} ...`);
    let files = fs.readdirSync(monitorPath);
    for (const file of files) {
        if (fs.lstatSync(monitorPath + file).isFile()) {
            if (file.indexOf(`task_`) === 0) {
                log.log(file);
                let task = require(monitorPath + file);
                task.name = file.split(`.`)[0];

                if (typeof task.trigger !== "function") {
                    throw new Error(`Task is missing a trigger function.`);
                }
                if (typeof task.action !== "function") {
                    throw new Error(`Task is missing an action function.`);
                }

                scheduleTasks.push(task);
            }
        }
    }
}

function setScheduleTimer() {
    if (scheduleTimer) {
        clearInterval(scheduleTimer);
    }

    //get mill seconds to next intervalMin min
    const intervalMin = 1;
    const curMin = dayjs(Date.now()).format("mm");
    const diff = intervalMin - (curMin % intervalMin);
    const sNext = dayjs().add(diff, "minute").format("YYYY-MM-DD HH:mm:00");
    const millsec = dayjs(sNext).diff(dayjs(), "ms");
    log.log(
        `Scheduler wil start at ${sNext} and run every ${intervalMin} min.`
    );

    setTimeout(() => {
        runTasks();
        scheduleTimer = setInterval(runTasks, intervalMin * 60000);
    }, millsec);
}

async function runTasks() {
    for (const task of scheduleTasks) {
        try {
            if (task.busy) {
                continue;
            }

            let triggered = await task.trigger();
            if (triggered !== true) {
                continue;
            }

            log.log(`${task.name} started running`);
            task.stratDate = ext.formatDate();
            task.busy = true;
            await task.action();

            log.log(`${task.name} done`);
            task.busy = false;
        } catch (error) {
            log.error(`${task.name} error: ${error}`);
        }
    }

    scheduleCount++;
    if (scheduleCount > 1000) {
        //reset timer to ensure interval stays on track
        scheduleCount = 0;
        setScheduleTimer();
    }
}

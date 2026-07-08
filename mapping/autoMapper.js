'use strict';

module.exports.autoMap = autoMap;

let mapPlan = [];
let mappedObj = {};

function autoMap(map, destObj) {
	if (!Array.isArray(map)) {
		throw new Error('Map must be an array');
	}

	mapPlan = map;

	mappedObj = deepLoopObj(destObj, ``);
	return mappedObj;
}

function assingValue(sourcePath, value) {
	let targetPath = findMapping(sourcePath);
	let objToSet = getObjByPath(mappedObj,targetPath);
	let pathSplit = targetPath.split(".");
	let prop = pathSplit[pathSplit.length-1];
	let updatedObj = updateObject(objToSet, prop, value);
	//setSubObjByPath(mappedObj, targetPath, value);
}

function findMapping(sourcePath) {
	//get target path from map plan
	let i = mapPlan.findIndex((x) => {
		if (x[1] === sourcePath) {
			return true;
		}
	});
	if (i === -1) {
		throw new Error(`${sourcePath} - Map plan not found`);
	} else {
		return mapPlan[i][0];
	}
}

function getObjByPath(obj, path) {
	//buildup source Obj
	let currentObj = mappedObj;
	let pathSplit = path.split(".");
	for (let i = 0; i < pathSplit.length; i++) {
		let key = pathSplit[i];
		if (i < pathSplit.length - 1) { //if not last item in path, ensure it exists
			if (currentObj[key] === undefined) {
				if (key === 'array') {
					currentObj[key] = [];
				} else {
					currentObj[key] = {};
				}
			}
			currentObj = currentObj[key];
		}
	};
	return currentObj;
}

function updateObject(obj, prop, value) {
	if (Array.isArray(obj)) {
		obj.push(value);
	} else {
		obj[prop] = value;
	}
}

function setSubObjByPath(mappedObj, targetPath, value) {
	//buildup source Obj
	let currentObj = mappedObj;
	let targetSplit = targetPath.split(".");
	for (let i = 0; i < targetSplit.length; i++) {
		let key = targetSplit[i];
		if (i < targetSplit.length - 1) { //if not last item in path, ensure it exists
			if (currentObj[key] === undefined) {
				currentObj[key] = {};
			}
			currentObj = currentObj[key];
		} else {
			if (Array.isArray(currentObj[key])) {
				currentObj[key].push(value);
			} else {
				currentObj[key] = value;
			}
			return currentObj[key];
		}
	};
}


function deepLoopObj(obj, pathKey) {
	for (const prop in obj) {
		if (Object.hasOwnProperty.call(obj, prop)) {
			const value = obj[prop];
			//check mapping key exists
			let thisPath;

			if (typeof value === "string" || typeof value === "number") {
				if (pathKey === ``) {
					thisPath = prop;
				} else {
					thisPath = `${pathKey}.${prop}`;
				}
				assingValue(thisPath, value);
			}
			else if (Array.isArray(value)) {
				if (pathKey === ``) {
					thisPath = prop;
				} else {
					thisPath = `${pathKey}.array`;
				}
				assingValue(thisPath, []); //create array on mapped object
				for (const item of value) {
					deepLoopObj(item, thisPath);
				}
			}
			else if (typeof value === "object") {
				if (pathKey === ``) {
					thisPath = prop;
				} else {
					thisPath = `${pathKey}.${prop}`;
				}
				deepLoopObj(value, thisPath);
			}
		}
	}
	return mappedObj;
}
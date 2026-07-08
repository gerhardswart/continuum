'use strict';
const { autoMap } = require('../mapping/autoMapper');

const input = {
    prop1: 'prop1',
    prop2: 'prop2',
    prop3: {
        sub1: 'sub1',
        sub2: 'sub2',
        sub3: { sub4: 'sub4' }
    },
    //arr1: ['aprop1', 'aprop2'],
    arr2: [{ a2prop1: 'a2val1', a2prop2: 'a2val2' }]
};

const expected = {
    prop1: 'prop1',
    prop2: 'prop2',
    sub1: 'sub1',
    sub2: 'sub2',
    sub3: { sub4: 'sub4'},
    //arrProp: ['aprop1', 'aprop2'],
    arrProp2: [{ p1: 'a2val1', p2: 'a2val2' }]
};

let mapPlan = [
    [`prop1`, `prop1`],
    [`prop2`, `prop2`],
    [`sub1`, `prop3.sub1`],
    [`sub2`, `prop3.sub2`],
    [`sub3.sub4`, `prop3.sub3.sub4`],
    [`arrProp`, `arr1`],
    [`arrProp2`, `arr2`],
    [`arrProp2.p1`, `arr2.a2prop1`],
    [`arrProp2.p2`, `arr2.a2prop2`],
];
let mapped = autoMap(mapPlan, input);

console.log(mapped);


if (JSON.stringify(mapped) === JSON.stringify(expected)) {
    console.log('Yeah');
} else {
    console.error('error');
}

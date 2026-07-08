'use strict';

const dayjs = require('dayjs');
const { MongoClient } = require('mongodb');
require('dotenv').config();

require('../backend/extend');
require(`../backend/progress`);
const { cProduct } = require('../entities/product');


module.exports.insertProduct = insertProduct;
module.exports.replaceProduct = replaceProduct;
module.exports.updateProduct = updateProduct;
module.exports.deleteProduct = deleteProduct;
module.exports.getAllProducts = getAllProducts;
module.exports.getAllSpotifyProds = getAllSpotifyProds;

module.exports.getProductsToCreateOnShopify = getProductsToCreateOnShopify;
module.exports.getProductsToUpdateToShopify = getProductsToUpdateToShopify;
module.exports.getProductsToDeleteFromShopify = getProductsToDeleteFromShopify;

module.exports.findSeganProduct = findSeganProduct;

module.exports.close = close;


function convertToISODate(prod) {
    function toISODate(date) {
        if (date) {
            return dayjs(date).toISOString();
        } else {
            return undefined;
        }
    }
    prod.dateInserted = toISODate(prod.dateInserted);
    prod.dateUpdated = toISODate(prod.dateUpdated);
    prod.dateDataUpdated = toISODate(prod.dateDataUpdated);
    prod.dateRecievedFromSegen = toISODate(prod.dateRecievedFromSegen);
    prod.dateUploadedToShopify = toISODate(prod.dateUploadedToShopify);
}

let db = undefined;

async function init() {
    try {
        if (db === undefined || db.client.s.hasBeenClosed === true) {
            const url = `mongodb://${process.env.DBuser}:${process.env.DBpass}@${process.env.DBhost}`;
            const client = new MongoClient(url);
            await client.connect();
            db = client.db(process.env.DBname);
        }
    } catch (error) {
        throw new Error(error);
    }
}

async function insertProduct(product) {
    if (product instanceof cProduct === false) {
        throw new Error('Product must be an instance of Product');
    }
    await init();
    product.dateInserted = dayjs().toISOString();
    convertToISODate(product);
    const insertResult = await db.collection('products').insertOne(product);
}

async function replaceProduct(product) {
    if (product instanceof cProduct === false) {
        throw new Error('Product must be an instance of Product');
    }

    await init();
    product.dateDataUpdated = dayjs().toISOString();
    product.dateUpdated = dayjs().toISOString();
    convertToISODate(product);
    const replaceResult = await db.collection('products').replaceOne({ _id: product._id }, product);
}

async function updateProduct(product, fields) {
    if (product instanceof cProduct === false) {
        throw new Error('Product must be an instance of Product');
    }

    if (fields instanceof Object === false) {
        throw new Error('fields must be an Array');
    }
    await init();
    fields.dateUpdated = dayjs().toISOString();
    convertToISODate(product);
    const updateResult = await db.collection('products').updateOne({ _id: product._id }, { $set: fields });
}

async function deleteProduct(product) {
    if ((product instanceof cProduct === false)) {
        throw new Error('Product must be an instance of Product');
    }
    await init();
};

async function findSeganProduct(product) {
    if (product instanceof cProduct === false) {
        throw new Error('Product must be an instance of Product');
    }
    await init();
    const collection = db.collection('products');

    if (product.dateRecievedFromSegen !== undefined && product.data.partNo !== undefined) {
        let prods = [];
        const cursor = await collection.find({ "data.partNo": product.data.partNo });
        for await (const doc of cursor) {
            prods.push(new cProduct(doc));
        }

        if (prods.length > 1) {
            throw new Error(`Found more then one!`);
        } else {
            return prods[0];
        }
    }
}

async function getAllProducts() {
    await init();
    const collection = db.collection('products');
    let prods = await collection.find({}).toArray();
    return prods;
}

async function getAllSpotifyProds() {
    await init();
    const collection = db.collection('products');
    let cursor = await collection.find({ shopifyID : {$ne: null}});
    let prods = [];
    for await (const doc of cursor) {
        prods.push({ id : doc.shopifyID, title: doc.data.title});
    }
    return prods;
}


async function getProductsToCreateOnShopify() {
    await init();
    const collection = db.collection('products');

    const cursor = await collection.find({ dateUploadedToShopify: null });
    let prods = [];
    for await (const doc of cursor) {
        prods.push(new cProduct(doc));
    }
    return prods;
}

async function getProductsToUpdateToShopify() {
    await init();
    const collection = db.collection('products');

    let cursor = collection.find({
        dateDataUpdated: { $gte: progress.dateShopifySynced }
    });

    let prods = [];
    for await (const doc of cursor) {
        prods.push(new cProduct(doc));
    }
    return prods;
}

async function getProductsToDeleteFromShopify() { }

async function close() {
    if (db !== undefined) {
        await db.client.close();
    }
}

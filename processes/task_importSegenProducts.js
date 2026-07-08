'use strict';

require('../backend/extend');
const log = require(`../backend/logger`);

const segen = require(`../intragtions/segenAPI`);
const segenApi = new segen(log);
const db = require(`../backend/db`);
const { cProduct, ProductSources } = require('../entities/product');
const mapSegenToProd = require('../mapping/mapSegenToProd');
const dayjs = require('dayjs');

module.exports.action = action;

async function action() {
    log.basicSetup(`logs\\task_importSegenProducts`);

    log.log('Starting Segen Import');

    try {
        let segenProducts = await segenApi.getProducts();
        await updateProductsWithDetails(segenProducts);
        await ext.debugSaveObj(segenProducts);

        //let segenProducts = await ext.debugGetObj();

        let prods = await mapProducts(segenProducts);
        await persistToDB(prods);

        log.log("Done");
    } catch (error) {
        log.error(error);
    } finally {
        await db.close();
    }
}


async function updateProductsWithDetails(segenProducts) {
    let functionList = [];
    for (let i = 0; i < segenProducts.length; i++) {
        functionList.push(async (resolve) => {
            try {
                let exInfo;
                let retry = 3;
                do {
                    try {
                        exInfo = await segenApi.getProductDetails(segenProducts[i].partNo);
                        retry = 0;
                    } catch (error) {
                        retry--;
                        //log.warn(error);
                        ext.delay(500);
                        if (retry === 0) {
                            throw error;
                        }
                    }
                } while (retry > 0);

                segenProducts[i] = { ...segenProducts[i], ...exInfo };
            } catch (error) {
                log.error(`PartNo : ${segenProducts[i].partNo}`);
                log.error(error);
            } finally {
                resolve();
            }
        });
    };
    await ext.bactchPromises(functionList, 100, 1000, (i) => {
        log.log(`Processing product details ${i}/${segenProducts.length}`);
    });

    log.log(`Processing product details ${segenProducts.length}/${segenProducts.length}`);
}

async function mapProducts(segenProducts) {
    let prods = [];
    for (let i = 0; i < segenProducts.length; i++) {
        let prod = new cProduct();

        let mapped = mapSegenToProd.map(segenProducts[i]);
        prod.source = ProductSources.Segen;
        prod.data = { ...prod.data, ...mapped };
        prod.dateRecievedFromSegen = dayjs().toISOString();

        prods.push(prod);
    }
    log.log(`Products count from ${prods.length}`);
    return prods;
}


async function persistToDB(prods) {
    let insertsCount = 0;
    let replaceCount = 0;
    let updateCount = 0;
    for (const prod of prods) {
        let dbProd = await db.findSeganProduct(prod);
        if (!dbProd) { //new product
            insertsCount++;
            await db.insertProduct(prod);
        } else { //update product
            if (JSON.stringify(prod.data) !== JSON.stringify(dbProd.data)) { //if data changed, update product else update meta
                dbProd.data = prod.data;
                const replaceResult = await db.replaceProduct(dbProd);
                replaceCount++;
            } else {
                const updateResult = await db.updateProduct(dbProd, { dateRecievedFromSegen: prod.dateRecievedFromSegen });
                updateCount++;
            }
        }
    }

    log.log(`Products count: ${prods.length}`);
    log.log(`Inserts count: ${insertsCount}`);
    log.log(`Replace count: ${replaceCount}`);
    log.log(`Update count: ${updateCount}`);

}
const dayjs = require('dayjs');

const log = require(`../backend/logger`);
require(`../backend/extend`);
require(`../backend/progress`);
const db = require(`../backend/db`);
const shopifyClass = require(`../intragtions/ShopifyAPi`);
const shopify = new shopifyClass(log);
const mapToShopify = require(`../mapping/mapStandardToShopify`);

module.exports.action = action;

async function action() {
    log.basicSetup(`logs\\task_syncShopifyProducts`);
    log.log('Starting Shopify Sync');

    if (progress.dateShopifySynced === undefined) {
        progress.dateShopifySynced = dayjs().toISOString();
    }

    try {
        let shopifyList = await shopify.getProducts();

        await createShopify(shopifyList);

        await updateShopify(shopifyList);

        await removeShopyifyProdsNotInDB(shopifyList);

        log.log("Done");
    } catch (error) {
        log.error(error);
    } finally {
        await db.close();
    }
}

async function createShopify(shopifyList) {
    let newProds = await db.getProductsToCreateOnShopify();
    log.log('Shopify create count: ' + newProds.length);
    let functionList = [];
    for (let i = 0; i < newProds.length; i++) {
        functionList.push(async (resolve) => {
            let prod = newProds[i];

            let mp = mapToShopify.map(prod);
            let shopifyID = await shopify.createProductWithMedia(mp);
            if (shopifyID === 'duplicate') {
                let newTitle = prod.data.title + " B";

                mp.input.title = newTitle;
                shopifyID = await shopify.createProductWithMedia(mp);

                //await db.updateProduct(prod, { "data.title": newTitle})
            }

             await db.updateProduct(prod, { shopifyID: shopifyID, dateUploadedToShopify: dayjs().toISOString() });
            resolve();
        });
    }
    await ext.bactchPromises(functionList, 10, 3000, (i) => {
        log.log(`Created ${i}/${newProds.length}`);
    });
}

async function updateShopify(shopifyList) {
    let updateProds = await db.getProductsToUpdateToShopify();
    log.log(`Shopify Updated count : ${updateProds.length}`);
    let functionList = [];
    for (let i = 0; i < updateProds.length; i++) {
        let prod = updateProds[i];
        functionList.push(async (resolve) => {
            let mp = mapToShopify.map(prod);
            mp.input.id = prod.shopifyID;
            let shopifyID = await shopify.updateProduct(mp);

            db.updateProduct(prod, { dateUploadedToShopify: dayjs().toISOString() });

            let found = shopifyList.find((x) => {
                return x.id === prod.shopifyID;
            });
            shopifyList = shopifyList.filter(item => item !== found)

            resolve();
        });
    }

    await ext.bactchPromises(functionList, 10, 1000, (i) => {
        log.log(`Updated ${i}/${updateProds.length}`);
    });
    progress.dateShopifySynced = dayjs().toISOString();
}

async function removeShopyifyProdsNotInDB(shopifyList) {
    let prods = await db.getAllSpotifyProds();
    for (const prod of prods) {
        let found = shopifyList.find((x) => {
            return x.id === prod.id;
        });
        shopifyList = shopifyList.filter(item => item !== found)
    }

    //delete prods from shopify that is left
    log.log(`Shopify Delete count : ${shopifyList.length}`);
    let functionList = [];
    for (let i = 0; i < shopifyList.length; i++) {
        functionList.push(async (resolve) => {
            let shopProd = shopifyList[i];
            await shopify.removeProd({ productId: shopProd.id });
            resolve();
        });
    }
    await ext.bactchPromises(functionList, 10, 1000, (i) => {
        log.log(`Deleted ${i}/${shopifyList.length}`);
    });

}
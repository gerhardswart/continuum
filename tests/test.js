
main();

async function main() {
    //const imp = require('../processes/task_importSegenProducts');
    //await imp.action();

    //const sync = require('../processes/task_syncShopifyProducts');
    //await sync.action();

    const shopApi = require('../intragtions/shopifyAPi');
    shopObj = new shopApi();
    let result = await shopObj.createCollection('testCollection','',{});
    console.log(result);

}

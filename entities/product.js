const dayjs = require('dayjs');
require('../backend/extend');

const ProductSources = {
    Segen: 'Segen'
};
module.exports.ProductSources = ProductSources;

class cProduct {
    _id = undefined; //mongodb id

    source = undefined;

    dateInserted = undefined;
    dateUpdated = undefined;
    dateDataUpdated = undefined;

    dateRecievedFromSegen = undefined;

    dateUploadedToShopify = undefined;
    shopifyID = undefined;

    data = {};

    constructor(product) {
        try {
            Object.seal(this);
            Object.seal(this.data);

            if (product !== undefined) {
                for (const key in product) {
                    if (Object.hasOwnProperty.call(product, key)) {
                        this[key] = product[key];
                    }
                }
            }

        } catch (error) {
            throw new Error(error);
        }
    }
}

module.exports.cProduct = cProduct;

var dataDef = {
    partNo: undefined,
    description: undefined,
    netPrice: undefined,
    currency: undefined,
    category: undefined,
    subCategory: undefined,
    manufacturer: undefined
};
module.exports.getBySegen = getBySegen

async function getBySegen() {
    for (let product of segenProducts) {
        let prod = await db.findProduct(product);
        if (prod) {
            product._id = prod._id;
            product.dateInserted = prod.dateInserted;
            await db.updateProduct(product);
        } else {
            await db.insertProduct(product);
        }
    }
    return
}
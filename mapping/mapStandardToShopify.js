'use strict';

const shopDataTemplate = {
    "input": {
        "bodyHtml": "",
        "collectionsToJoin": [
            ""
        ],
        "collectionsToLeave": [
            ""
        ],
        "customProductType": "",
        "descriptionHtml": "",
        "giftCard": true,
        "giftCardTemplateSuffix": "",
        "handle": "",
        "id": "",
        "images": [
            {
                "altText": "",
                "id": "",
                "src": ""
            }
        ],
        "metafields": [
            {
                "description": "",
                "id": "",
                "key": "",
                "namespace": "",
                "type": "",
                "value": ""
            }
        ],
        "options": [
            ""
        ],
        "privateMetafields": [
            {
                "key": "",
                "namespace": "",
                "owner": "",
                "valueInput": {
                    "value": "",
                    "valueType": ""
                }
            }
        ],
        "productCategory": {
            "productTaxonomyNodeId": ""
        },
        "productPublications": [
            {
                "channelHandle": "",
                "channelId": "",
                "publicationId": "",
                "publishDate": ""
            }
        ],
        "productType": "",
        "publications": [
            {
                "channelHandle": "",
                "channelId": "",
                "publicationId": "",
                "publishDate": ""
            }
        ],
        "publishDate": "",
        "publishOn": "",
        "published": true,
        "publishedAt": "",
        "redirectNewHandle": true,
        "requiresSellingPlan": true,
        "seo": {
            "description": "",
            "title": ""
        },
        "standardizedProductType": {
            "productTaxonomyNodeId": ""
        },
        "status": "",
        "tags": [
            ""
        ],
        "templateSuffix": "",
        "title": "",
        "variants": [
            {
                "barcode": "",
                "compareAtPrice": "",
                "fulfillmentServiceId": "",
                "harmonizedSystemCode": "",
                "id": "",
                "imageId": "",
                "imageSrc": "",
                "inventoryItem": {
                    "cost": "",
                    "tracked": true
                },
                "inventoryManagement": "",
                "inventoryPolicy": "",
                "inventoryQuantities": [
                    {
                        "availableQuantity": 1,
                        "locationId": ""
                    }
                ],
                "mediaId": "",
                "mediaSrc": [
                    ""
                ],
                "metafields": [
                    {
                        "description": "",
                        "id": "",
                        "key": "",
                        "namespace": "",
                        "type": "",
                        "value": ""
                    }
                ],
                "options": [
                    ""
                ],
                "position": 1,
                "price": "",
                "privateMetafields": [
                    {
                        "key": "",
                        "namespace": "",
                        "owner": "",
                        "valueInput": {
                            "value": "",
                            "valueType": ""
                        }
                    }
                ],
                "productId": "",
                "requiresComponents": true,
                "requiresShipping": true,
                "sku": "",
                "taxCode": "",
                "taxable": true,
                "title": "",
                "weight": 1.1,
                "weightUnit": ""
            }
        ],
        "vendor": ""
    },
    "media": [
        {
            "alt": "",
            "mediaContentType": "",
            "originalSource": ""
        }
    ]
};

module.exports.map = map;

function map(prod) {
    let shopInput;
    const sData = prod.data;
    shopInput = {
        "input": {
            "title": sData.title,
            "variants": [{
                "price": sData.netPrice
            }]
        }
    };

    shopInput.input.bodyHtml = sData.descriptionHtml;

    if (sData.ImageUrl !== undefined) {
        shopInput.media = [
            {
                "alt": "",
                "mediaContentType": "IMAGE",
                "originalSource": sData.ImageUrl
            }
        ];
    }


    shopVar = shopInput.input.variants[0];
    //shopVar.imageId = 'image';
    //shopVar.imageSrc = sData.ImageUrl;


    if (sData.weight !== undefined) {
        shopVar.weight = parseFloat(sData.weight);
    }
    if (sData.weightUnit !== undefined) {
        if (sData.weightUnit.toLowerCase() === 'kg') {
            shopVar.weightUnit = 'KILOGRAMS';
        } else {
            throw new Error('mapToShopify -  mapping error. Unspecfiified weightUnit!');
        }
    }

    "productCategory": {
        "productTaxonomyNodeId": ""
    },


    return shopInput;
}
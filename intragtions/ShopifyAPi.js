// Shopify Graphql documentation
//https://shopify.dev/docs/api/admin-graphql/2023-07/mutations/productCreate
//test shop url  https://admin.shopify.com/store/quickstart-82337188


const axios = require('axios');

require('../backend/extend');

let config = {
    method: 'post',
    maxBodyLength: Infinity,
    url: `${process.env.ShopifyUrl}`,
    headers: {
        'X-Shopify-Access-Token': 'shpua_27258ff8cd4405e3a31b788eed57a139',
        'Content-Type': 'application/json'
    }
};

//https://shopify.dev/docs/api/admin-graphql/2022-10/queries/products#examples-Get_10_products_after_a_given_cursor_and_whether_or_not_there_is_a_subsequent_page_of_______results


module.exports = class ShopifyAPi {

    log;

    constructor(log) {
        this.log = log;
    }

    async doRequest(config) {
        let retriesLeft = 3;
        let result;
        do {
            try {
                let resp = await axios.request(config);

                if (resp.data.errors !== undefined && resp.data.errors.length > 0) {
                    if (resp.data.errors[0].message === 'Throttled' && retriesLeft > 0) {
                        await ext.delay(2000);
                        retriesLeft--;
                    } else {
                        throw new Error(resp.data.errors[0].message);
                    }
                } else {
                    retriesLeft = 0;
                    result = resp;
                }
            } catch (error) {
                throw new Error(error.message);
            }
        } while (retriesLeft > 0);

        return result;
    }

    async getProducts() {
        let lastCursor = undefined;
        let hasNextPage = false;
        let prods = [];
        do {
            let afterStr = (lastCursor !== undefined) ? `, after: "${lastCursor}"` : '';

            let data = JSON.stringify({
                query: `{ products(first:250 ${afterStr})
                {
                    edges {
                        node { id title handle}
                        cursor
                    }
                    pageInfo {
                        hasNextPage
                    }
                }}`,
                variables: {}
            });

            config.data = data;

            let response = await this.doRequest(config);

            let products;
            if (response.data.data !== undefined && response.data.data.products !== undefined) {
                products = response.data.data.products.edges;
                hasNextPage = response.data.data.products.pageInfo.hasNextPage;
            }
            if (products !== undefined) {
                lastCursor = (hasNextPage) ? products[249].cursor : undefined;

                products.forEach(x => {
                    prods.push(x.node);
                });
            }

        } while (hasNextPage);

        this.log.log(`Spotify products count : ${prods.length}`);

        return prods;
    };

    createProduct = async function (input) {
        const CREATE_PRODUCTS_MUTATION = `
  mutation populateProduct($input: ProductInput!) {
    productCreate(input: $input) {
      product {
        id
      }
    }
  }
`;

        config.data = JSON.stringify({
            query: CREATE_PRODUCTS_MUTATION,
            variables: input,
        });


        let response = await this.doRequest(config);
        if (response.data.errors !== undefined && response.data.errors.length > 0) {
            throw new Error(response.data.errors[0].message);
        } else {
            return response.data.data.productCreate.product.id;
        }
    };

    createProductWithMedia = async function (input) {
        const CREATE_PRODUCTS_MUTATION = `
    mutation CreateProductWithNewMedia($input: ProductInput!, $media: [CreateMediaInput!]) {
        productCreate(input: $input, media: $media) {
          product {
            id
            title
            media(first: 10) {
              nodes {
                alt
                mediaContentType
                preview {
                  status
                }
              }
            }
          }
          userErrors {
            field
            message
          }
        }
      }
`;

        config.data = JSON.stringify({
            query: CREATE_PRODUCTS_MUTATION,
            variables: input,
        });

        let response = await this.doRequest(config);

        if (response.data.errors !== undefined && response.data.errors.length > 0) {
            throw new Error(response.data.errors[0].message);
        }
        if (response.data.data.productCreate.userErrors !== undefined && response.data.data.productCreate.userErrors.length) {
            if (response.data.data.productCreate.userErrors[0].message === 'Handle has already been taken') {
                return 'duplicate';
            }
            throw new Error(response.data.data.productCreate.userErrors[0].message);
        }

        return response.data.data.productCreate.product.id;
    };

    updateProduct = async function (input) {
        const UPDATE_PRODUCTS_MUTATION = `
    mutation productUpdate($input: ProductInput!) {
        productUpdate(input: $input) {
          product {
            id
            metafields(first: 3) {
              edges {
                node {
                  id
                  namespace
                  key
                  value
                }
              }
            }
          }
          userErrors {
            message
            field
          }
        }
      }`;

        config.data = JSON.stringify({
            query: UPDATE_PRODUCTS_MUTATION,
            variables: input,
        });


        let response = await this.doRequest(config);

        if (response.data.errors !== undefined && response.data.errors.length > 0) {
            throw new Error(response.data.errors[0].message);
        }

        if (response.data.data.productUpdate.userErrors !== undefined && response.data.data.productUpdate.userErrors.length) {
            throw new Error(response.data.data.productUpdate.userErrors[0].message);
        }

        return response.data.data.productUpdate.product.id;
    };

    removeProd = async function (input) {
        const DELETE_PRODUCTS_MUTATION = `
  mutation productDeleteAsync($productId: ID!) {
    productDeleteAsync(productId: $productId) {
      userErrors {
        field
        message
      }
    }
  }`;

        config.data = JSON.stringify({
            query: DELETE_PRODUCTS_MUTATION,
            variables: input,
        });

        let response = await this.doRequest(config);

        if (response.data.errors !== undefined && response.data.errors.length > 0) {
            throw new Error(response.data.errors[0].message);
        }
        if (response.data.data.productDeleteAsync.userErrors !== undefined && response.data.data.productDeleteAsync.userErrors.length) {
            throw new Error(response.data.data.productDeleteAsync.userErrors[0].message);
        }

        return true;

    };

    createCollection = async function (title, image, product) {
        const CREATE_COLLECTION_MUTATION = `
      mutation CollectionCreate($input: CollectionInput!) {
        collectionCreate(input: $input) {
          userErrors {
            field
            message
          }
          collection {
            id
            title
            image {
              id
              src
              altText
            }
            descriptionHtml
            handle
            sortOrder
            ruleSet {
              appliedDisjunctively
              rules {
                column
                relation
                condition
              }
            }
          }
        }
      }`;

        const input = {
            "input": {
                "title": title,
            }
        };

        config.data = JSON.stringify({
            query: CREATE_COLLECTION_MUTATION,
            variables: input,
        });

        let response = await this.doRequest(config);

        if (response.data.errors !== undefined && response.data.errors.length > 0) {
            throw new Error(response.data.errors[0].message);
        }

        if (response.data.data.collectionCreate.userErrors !== undefined && response.data.data.collectionCreate.userErrors.length) {
            throw new Error(response.data.data.collectionCreate.userErrors[0].message);
        }

        return true;
    };

};
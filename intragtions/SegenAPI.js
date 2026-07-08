const axios = require('axios');
require('dotenv').config();
require('../backend/extend');

const baseUrl = `${process.env.SegenUrl}`;
var configTemplate = {
    method: 'get',
    maxBodyLength: Infinity,
    headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'Accept': 'application/json',
    }
};

module.exports = class segenAPI {

    log;

    constructor(log) {
        this.log = log;
    }

    SetAccessToken = async function () {
        if (!configTemplate.headers.Authorization) {
            this.log.log('Getting access token');
            let config = configTemplate;
            config.url = baseUrl + '/token';
            config.data = new URLSearchParams({
                'userName': `${process.env.SegenUsername}`,
                'password': `${process.env.SegenPassword}`,
                'grant_type': 'password'
            });

            const response = await axios.request(config)
                .catch((error) => {
                    throw new Error(error.message);
                });
            let accessToken = response.data.access_token;
            if (accessToken === undefined) {
                throw new Error('Error with Segen AccessToken');
            }

            configTemplate.headers.Authorization = 'Bearer ' + accessToken;
            this.log.log('Have access token');
        }

        return configTemplate;
    };

    getManufacturers = async function () {
        let config = await this.SetAccessToken();
        config.url = baseUrl + '/api/v1/manufacturers';

        const result = await axios.request(config)
            .catch((error) => {
                throw new Error(error.message);
            });

        return result.data;
    };

    getProducts = async function () {
        this.log.log('Getting Segen API products');
        let config = await this.SetAccessToken();
        let pageNumber = 0;
        let totalPages = 1;
        let products = [];

        while (pageNumber < totalPages) {
            pageNumber++;
            config.url = baseUrl + `/api/v1/products?pageNumber=${pageNumber}&pageSize=200`;
            const result = await axios.request(config)
                .catch((error) => {
                    throw new Error(error.message);
                });
            for (const prod of result.data.items) {
                //prod.lastRecieved = dayjs().format('YYYY/MM/DD HH:mm:ss');
                products.push(prod);
            }
            totalPages = result.data.paging.totalPages;
            this.log.log(`Page: ${pageNumber}/${totalPages}   Products: ${products.length}/${result.data.paging.totalItems}`);
        }

        this.log.log('Done Segen API products');
        return products;
    };

    getProductDetails = async function (partNo) {
        let config = await this.SetAccessToken();
        enPartNo = encodeURIComponent(partNo).replace(/\./g, '%2E');
        config.url = baseUrl + `/api/v1/products/${enPartNo}`;
        const result = await axios.request(config)
            .catch((error) => {
                if (error.code === 'ERR_BAD_REQUEST' && partNo.includes('.')) {
                    this.log.warn(`Partno ${partNo} contains an "." . This is an issue on the Segen API.`);
                    return { data: undefined };
                } else {
                    let msg = JSON.stringify(config);
                    throw new Error(msg + ': ' + error);
                }
            });
        let prod = result.data;
        return prod;
    };
};

# Continuum

Continuum is a Node.js automation project that syncs product data from Segen into a MongoDB database and then pushes the catalog to Shopify.

## Overview

The application runs a scheduler that discovers task modules from the processes folder and executes them on a repeating interval. The current workflow is:

1. Import product listings from the Segen API.
2. Retrieve additional product details for each item.
3. Map Segen data into the internal product model.
4. Persist products in MongoDB.
5. Sync the resulting catalog to Shopify by creating, updating, or removing products.

## What the project does

- Imports product data from Segen.
- Stores normalized product records in MongoDB.
- Maps product fields into Shopify-compatible payloads.
- Keeps a lightweight progress state in progress.json.
- Writes operational logs to the logs folder.

## Project structure

- scheduler.js - main entry point that loads and runs scheduled tasks.
- processes/ - task modules that implement the scheduled workflow.
    - task_importSegenProducts.js - imports products from Segen.
    - task_syncShopifyProducts.js - syncs products to Shopify.
- backend/ - shared helpers for logging, database access, and progress state.
- entities/ - product model definitions.
- mapping/ - field mapping logic between Segen and Shopify.
- intragtions/ - integrations for Segen and Shopify APIs.
- tests/ - basic test coverage for the mapper and related logic.

## Requirements

- Node.js
- npm
- MongoDB instance
- Access to the Segen API
- Shopify Admin API access

## Installation

```bash
npm install
```

## Configuration

Create a .env file in the project root with the required environment values:

```env
DBuser=your_mongo_user
DBpass=your_mongo_password
DBhost=your_mongo_host
DBname=your_mongo_database

SegenUrl=https://your-segen-api-url
SegenUsername=your_segen_username
SegenPassword=your_segen_password

ShopifyUrl=https://your-shopify-admin-url
```

> The Shopify integration currently uses a configured access token inside the integration code, so verify that value before running the sync.

## Running the scheduler

Start the scheduler with:

```bash
node scheduler.js
```

The scheduler will load every task file in the processes folder that starts with task\_ and run it on a one-minute interval.

## Logging and progress

- Logs are written under the logs folder.
- Progress state is stored in progress.json.
- The scheduler uses the backend logger for console output and file-based logging.

'use strict';

module.exports.map = map;

function map(segenData) {

	let mapped = {};
	let mappingIssues = [];
	mapped.partNo = segenData.partNo;
	mapped.title = segenData.description;
	mapped.netPrice = segenData.netPrice;
	mapped.currency = segenData.currency;
	mapped.category = segenData.category;
	mapped.subCategory = segenData.subCategory;
	mapped.manufacturer = segenData.manufacturer;

	if (segenData.detail !== undefined) {
		let sDetail = segenData.detail;
		if (sDetail.specifications !== undefined) {
			for (const spec of sDetail.specifications) {
				switch (spec.label.toLowerCase()) {
					case 'weight':
						let split = spec.value.split(' ');
						mapped.weight = split[0];
						mapped.weightUnit = split[1];
						break;

					default:
						let msg = `${spec.label}:${spec.value} - Don't know how to map specification`;
						mappingIssues.push(msg);
						log.warn(msg);
				}
			}

			if (sDetail.documents !== undefined) {
				mapped.documents = sDetail.documents;
			}
			if (sDetail.productImageUrl !== undefined) {
				mapped.ImageUrl = sDetail.productImageUrl;
			}
			if (sDetail.textSummary !== undefined) {
				mapped.descriptionHtml = sDetail.textSummary;
			}
		}
	}
	return mapped;
}
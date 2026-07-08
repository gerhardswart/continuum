const { autoMap } = require('./autoMapper');

module.exports.map = map;

/*
	let mapPlan = {
		descriptionHtml: segenData.detail.textSummary,
	};
*/


function map(segenData) {

	//targetPath = sourcePath
	let mapPlan = [
		[`partNo`, `partNo`],
		[`title`, `description`],
		[`netPrice`, `netPrice`],
		[`currency`, `currency`],
		[`category`, `category`],
		[`subCategory`, `subCategory`],
		[`manufacturer`, `manufacturer`],
		[`lastRecieved`, `lastRecieved`],
		[`descriptionHtml`, `detail.textSummary`],
		[`specifications`, `detail.specifications`],
		[`specifications.label`, `detail.specifications.label`],
		[`specifications.value`, `detail.specifications.value`],
		[`documents`, `detail.documents`],
		[`documents.title`, `detail.documents.title`],
		[`documents.url`, `detail.documents.url`],
		[`ImageUrl`, `detail.productImageUrl`]
	];
	let mapped = autoMap(mapPlan, segenData);

	let sDetail = segenData.detail;
	if (sDetail.specifications !== undefined) {
		for (const spec of sDetail.specifications) {
			switch (spec.label.toLowerCase()) {
				case 'weight':``
					split = spec.value.split(' ');
					mapped.weight = split[0];
					mapped.weightUnit = split[1];
					break;

				default:
					throw new Error('Undefined specification');
			}
		}

		if (sDetail.documents !== undefined) {
			mapped.documents = sDetail.documents;
		}
		if (sDetail.productImageUrl !== undefined) {
			mapped.productImageUrl = sDetail.productImageUrl;
		}
		if (sDetail.textSummary !== undefined) {
			mapped.textSummary = sDetail.textSummary;
		}
	}
	return mapped;
}
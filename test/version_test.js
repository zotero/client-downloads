const rp = require('request-promise');
const url = 'http://localhost:12562/version.php';
const assert = require('chai').assert;

describe("Version", function () {
	it("should return the latest version as plain text", async function () {
		var res = await rp({
			uri: url + '?channel=release&platform=mac',
			resolveWithFullResponse: true
		});
		assert.equal(res.statusCode, 200);
		assert.match(res.headers['content-type'], /^text\/plain/);
		assert.match(res.body, /^10\.0(\.[\d]+)?$/);
	});

	it("should return all platforms as JSON when no platform given", async function () {
		var res = await rp({
			uri: url + '?channel=release',
			resolveWithFullResponse: true
		});
		assert.equal(res.statusCode, 200);
		assert.match(res.headers['content-type'], /^application\/json/);
		var body = JSON.parse(res.body);
		assert.match(body.mac, /^10\.0(\.[\d]+)?$/);
		assert.match(body['win-x64'], /^10\.0(\.[\d]+)?$/);
		assert.match(body['linux-x86_64'], /^10\.0(\.[\d]+)?$/);
	});

	it("should leave out platforms on an older major version", async function () {
		var res = await rp({
			uri: url + '?channel=beta',
			resolveWithFullResponse: true
		});
		var body = JSON.parse(res.body);
		var majors = new Set(Object.values(body).map(v => parseInt(v)));
		assert.equal(majors.size, 1);
		assert.notProperty(body, 'linux-i686');
	});
});

const { Builder, parseStringPromise } = require("xml2js");

function jsonToXml(json) {
    const builder = new Builder({ headless: true });
    return builder.buildObject(json);
}

async function xmlToJson(xml) {
    return await parseStringPromise(xml, { explicitArray: false });
}

module.exports = { jsonToXml, xmlToJson };

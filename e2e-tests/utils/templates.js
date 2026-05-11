const fs = require('fs');
const path = require('path');

let templates = [];

const collectFromDir = (dir) => {
  fs.readdirSync(dir).forEach((file) => {
    if (file.endsWith('.gitattributes')) {
      templates.push(file.replace(/\.gitattributes$/, ''));
    }
  });
};

try {
  collectFromDir('./gitattributes');
  collectFromDir('./gitattributes/Global');
  collectFromDir('./gitattributes/community');
} catch (e) {
  console.log(e);
}

const randomTemplate = () => randomTemplates(1)[0];
const randomTemplates = (n) => {
  testTemplates = [];
  for (let index = 0; index < n; index++) {
    const myNumArr = new Uint32Array(1);
    crypto.getRandomValues(myNumArr);
    const randomNumber = Number(`0.${myNumArr[0]}`);

    testTemplates.push(templates[Math.floor(randomNumber * templates.length)])
  }
  return testTemplates;
}
module.exports = { randomTemplate, randomTemplates, templates }

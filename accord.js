import 'dotenv/config';
import puppeteer from 'puppeteer-extra';
import StealthPlugin from 'puppeteer-extra-plugin-stealth';

puppeteer.use(StealthPlugin());

const LOGIN_URL = process.env.accord_url_login;
const documentValue = process.env.accord_dni;
const password = process.env.accord_password;

const selectors = {
  document: '#inputDocument',
  password: '#inputPassword',
  submit: '#layoutAuthentication_content > main > div > div > div > div > div.card-body > form > div.d-flex.align-items-center.justify-content-between.mt-4.mb-0 > button'
};

const assertEnv = () => {
  if (!LOGIN_URL || !documentValue || !password) {
    throw new Error('Faltan variables de entorno para Accord: accord_url_login, accord_dni, accord_password');
  }
};

const createBrowser = async (visible) => {
  return puppeteer.launch({
    headless: !visible,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });
};

const waitForSelector = async (page, selector, timeout = 60000) => {
  await page.waitForSelector(selector, { visible: true, timeout });
};

const login = async (page) => {
  await page.goto(LOGIN_URL, { waitUntil: 'networkidle2' });

  await waitForSelector(page, selectors.document);
  await page.click(selectors.document, { clickCount: 3 });
  await page.type(selectors.document, documentValue, { delay: 50 });

  await waitForSelector(page, selectors.password);
  await page.click(selectors.password, { clickCount: 3 });
  await page.type(selectors.password, password, { delay: 50 });

  await waitForSelector(page, selectors.submit);
  await Promise.all([
    page.click(selectors.submit),
    page.waitForNavigation({ waitUntil: 'networkidle2', timeout: 60000 }).catch(() => null)
  ]);

  console.log('Login Accord ejecutado en:', page.url());

  const bodyText = await page.evaluate(() => document.body.innerText.toLowerCase());
  const expectedName = 'rodrigo ezequiel villalba';
  if (!bodyText.includes(expectedName)) {
    throw new Error(`Login Accord falló o no se encontró el nombre: ${expectedName}`);
  }

  console.log('Accord login verificado: nombre encontrado en la página.');
};

export const run = async ({ visible = false } = {}) => {
  assertEnv();

  const browser = await createBrowser(visible);
  try {
    const page = await browser.newPage();
    page.setDefaultTimeout(60000);

    await login(page);
  } finally {
    await browser.close();
  }
};

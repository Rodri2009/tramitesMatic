import 'dotenv/config';
import puppeteer from 'puppeteer-extra';
import StealthPlugin from 'puppeteer-extra-plugin-stealth';

puppeteer.use(StealthPlugin());

const HOME_URL = 'https://rrhh.agpsau.gob.ar/';
const PLAN_URL = process.env.rrhh_plan_url || 'https://rrhh.agpsau.gob.ar/planSalud';
const ASISTENCIAS_URL = 'https://rrhh.agpsau.gob.ar/asistencias';
const loginUrl = process.env.rrhh_url_login;
const username = process.env.rrhh_username;
const password = process.env.rrhh_password;

const selectors = {
  username: 'input[placeholder="Ingresar mail o usuario"]',
  password: 'input[placeholder="Ingresar contraseña"]',
  submit: 'button[type="submit"]',
  rvXPath: '//span[contains(normalize-space(.), "RV")]',
  planContainer: '#root main .mantine-Stack-root',
  planChildren: '#root main .mantine-Stack-root > div',
  asistenciasTable: '#root > div > main > div > div > div > div.m_1b7284a3.mantine-Paper-root > table > tbody',
  asistenciasFirstRow: '#root > div > main > div > div > div > div.m_1b7284a3.mantine-Paper-root > table > tbody > tr:first-child'
};

const assertEnv = () => {
  if (!loginUrl || !username || !password) {
    throw new Error('Faltan variables de entorno para RRHH: rrhh_url_login, rrhh_username, rrhh_password');
  }
};

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const waitForXPath = async (page, xpath, timeout = 60000) => {
  const handle = await page.waitForFunction(
    (path) => {
      const result = document.evaluate(path, document, null, XPathResult.FIRST_ORDERED_NODE_TYPE, null);
      return result.singleNodeValue;
    },
    { timeout },
    xpath
  );
  const element = await handle.asElement();
  if (!element) {
    throw new Error(`XPath no resolvió a un elemento: ${xpath}`);
  }
  return element;
};

const createBrowser = async (visible) => {
  return puppeteer.launch({
    headless: !visible,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });
};

const login = async (page) => {
  await page.goto(loginUrl, { waitUntil: 'networkidle2' });

  await page.waitForSelector(selectors.username, { visible: true });
  await page.click(selectors.username, { clickCount: 3 });
  await page.type(selectors.username, username, { delay: 50 });

  await page.waitForSelector(selectors.password, { visible: true });
  await page.click(selectors.password, { clickCount: 3 });
  await page.type(selectors.password, password, { delay: 50 });

  await page.waitForSelector(selectors.submit, { visible: true });
  await Promise.all([
    page.click(selectors.submit),
    page.waitForNavigation({ waitUntil: 'networkidle2', timeout: 60000 }).catch(() => null)
  ]);

  const rvElement = await waitForXPath(page, selectors.rvXPath, 60000);
  const rvText = await page.evaluate((el) => el.textContent.trim(), rvElement);
  if (!rvText.includes('RV')) {
    throw new Error(`Texto encontrado en RV es incorrecto: "${rvText}"`);
  }

  console.log('Login correcto RRHH: se encontró RV en la página.', rvText);
};

const goHome = async (page) => {
  await page.goto(HOME_URL, { waitUntil: 'networkidle2' });
  console.log('Navegó a la página principal RRHH:', HOME_URL);
};

const actionPlan = async (page, list) => {
  await page.goto(PLAN_URL, { waitUntil: 'networkidle2' });
  await page.waitForSelector(selectors.planContainer, { visible: true });
  console.log('Ingresó a Plan Salud:', PLAN_URL);

  if (!list) {
    console.log('Use -l o --list para mostrar el listado completo de Plan Salud.');
    return;
  }

  await sleep(2000);
  const divs = await page.$$eval(selectors.planChildren, (elements) =>
    elements.map((el) => el.innerText.trim())
  );

  console.log('Listado de divs en Plan Salud:');
  console.log(JSON.stringify(divs, null, 2));
};

const actionAsistencias = async (page, list) => {
  await page.goto(ASISTENCIAS_URL, { waitUntil: 'networkidle2' });
  await page.waitForSelector(selectors.asistenciasTable, { visible: true });
  console.log('Ingresó a Asistencias:', ASISTENCIAS_URL);

  if (list) {
    const rows = await page.$$eval(`${selectors.asistenciasTable} > tr`, (elements) =>
      elements.map((row) => row.innerText.trim())
    );
    console.log('Listado completo de filas en Asistencias:');
    console.log(JSON.stringify(rows, null, 2));
    return;
  }

  const firstRowText = await page.$eval(selectors.asistenciasFirstRow, (row) => row.innerText.trim());
  console.log('Primera fila de Asistencias:');
  console.log(firstRowText);
};

export const run = async ({ action = null, list = false, visible = false } = {}) => {
  assertEnv();

  const browser = await createBrowser(visible);
  try {
    const page = await browser.newPage();
    page.setDefaultTimeout(60000);

    await login(page);

    if (!action) {
      await goHome(page);
      return;
    }

    if (action === 'plan') {
      await actionPlan(page, list);
      return;
    }

    if (action === 'asistencias') {
      await actionAsistencias(page, list);
      return;
    }

    console.warn('Acción RRHH no reconocida:', action);
  } finally {
    await browser.close();
  }
};

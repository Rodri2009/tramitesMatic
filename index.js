import { run as runRRHH } from './rrhh.js';
import { run as runAccord } from './accord.js';

const helpText = `Uso:
  npm start -- [opciones]

Opciones:
  -h, --help            Muestra esta ayuda
  -ps, --plansalud       Ejecuta RRHH y abre Plan Salud
  -a, --asistencias     Ejecuta RRHH y abre Asistencias
  -ac, --accord         Ejecuta Accord
  -l, --list            Muestra el listado completo en la acción seleccionada
  --visible             Abre el navegador en modo visible

Ejemplos:
  npm start -- -ps -l
  npm start -- -a -l
  npm start -- -a
  npm start -- -ac --visible
`;

const parseArgs = () => {
  const rawArgs = process.argv.slice(2);
  const flags = { help: false, service: null, action: null, list: false, visible: false };

  rawArgs.forEach((arg) => {
    switch (arg) {
      case '-h':
      case '--help':
        flags.help = true;
        break;
      case '-ps':
      case '--plansalud':
        flags.service = 'rrhh';
        flags.action = 'plan';
        break;
      case '-a':
      case '--asistencias':
        flags.service = 'rrhh';
        flags.action = 'asistencias';
        break;
      case '-ac':
      case '--accord':
        flags.service = 'accord';
        break;
      case '-l':
      case '--list':
        flags.list = true;
        break;
      case '--visible':
        flags.visible = true;
        break;
      default:
        console.warn(`Advertencia: argumento no reconocido: ${arg}`);
    }
  });

  if (!flags.service) {
    flags.service = 'rrhh';
  }

  if (flags.service === 'rrhh' && flags.action === null && flags.list) {
    console.log('Nota: sin -ps o -a, -l no hace nada en RRHH.');
  }

  if (flags.service === 'rrhh' && flags.action === 'plan' && !flags.list) {
    console.log('Nota: use -l o --list para mostrar el listado de plan salud.');
  }

  if (flags.service === 'rrhh' && flags.action === 'asistencias' && !flags.list) {
    console.log('Nota: sin -l se mostrará solo la primera fila de asistencias.');
  }

  return flags;
};

const run = async () => {
  const { help, service, action, list, visible } = parseArgs();

  if (help) {
    console.log(helpText);
    return;
  }

  if (service === 'accord') {
    await runAccord({ visible, action, list });
    return;
  }

  await runRRHH({ action, list, visible });
};

run().catch((error) => {
  console.error('Error en la ejecución:', error.message || error);
  process.exit(1);
});

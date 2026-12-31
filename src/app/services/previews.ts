export const origin = 'https://germanherrera.co';
export const languages = ['en', 'es', 'fr'];
export const projects: Record<string, string> = { '1': 'interactive-cv', '3': 'hms' };

const copy: Record<string, string[][]> = {
  infrastructure: [
    ['How this site runs', 'Explore the Angular frontend, Firestore database and Raspberry Pi backend with live browser checks.'],
    ['Cómo funciona este sitio', 'Explora Angular, Firestore y el servidor Raspberry Pi con comprobaciones en vivo desde tu navegador.'],
    ['Comment fonctionne ce site', 'Découvrez Angular, Firestore et le serveur Raspberry Pi avec des vérifications en direct depuis votre navigateur.']
  ],
  resume: [
    ['Professional CV', 'Explore my work in full-stack development, data analysis, IT support and application support in Montréal.'],
    ['Currículum profesional', 'Conoce mi experiencia en desarrollo full stack, análisis de datos, soporte técnico y soporte de aplicaciones en Montreal.'],
    ['CV professionnel', 'Découvrez mon parcours en développement full stack, en analyse de données, en soutien informatique et en soutien applicatif à Montréal.']
  ],
  projects: [
    ['Projects', 'Explore my interactive CV and hospital management demo, from Angular and Firebase to PHP and MariaDB.'],
    ['Proyectos', 'Explora mi CV interactivo y mi demo de gestión hospitalaria con Angular, Firebase, PHP y MariaDB.'],
    ['Projets', 'Découvrez mon CV interactif et ma démo de gestion hospitalière avec Angular, Firebase, PHP et MariaDB.']
  ],
  posts: [
    ['Technical blog', 'Practical notes on SQL, web development, AI and hosting a backend on a Raspberry Pi.'],
    ['Blog técnico', 'Experiencias con SQL, desarrollo web, inteligencia artificial y un servidor en Raspberry Pi.'],
    ['Blogue technique', 'Retours d’expérience sur SQL, le développement Web, l’intelligence artificielle et mon serveur Raspberry Pi.']
  ],
  'post/06eQGpThJf8edNevTG0H': [
    ['My backend and AI assistant on Raspberry Pi', 'How I combine cloud services, a Raspberry Pi and a small language model to run and monitor this website.'],
    ['Mi servidor y asistente de IA en Raspberry Pi', 'Cómo combino servicios en la nube, una Raspberry Pi y un modelo de lenguaje ligero para gestionar y supervisar mi sitio.'],
    ['Mon serveur et mon assistant IA sur Raspberry Pi', 'Comment je combine services infonuagiques, Raspberry Pi et modèle de langage léger pour exploiter et surveiller mon site.']
  ],
  'post/5eYrGU9MKWRkjHyCNsPX': [
    ['What is a SQL JOIN?', 'How a JOIN connects records from different tables using fields they have in common.'],
    ['¿Qué es un JOIN en SQL?', 'Cómo relacionar registros de distintas tablas mediante campos en común.'],
    ['Qu’est-ce qu’une jointure SQL ?', 'Comment relier les enregistrements de plusieurs tables à partir de champs communs.']
  ],
  'post/GUFfx42hvr3kF0z5EhEa': [
    ['An introduction to AI language models', 'A look at the mathematical models behind AI tools and the limits of comparisons with the human brain.'],
    ['Introducción a los modelos de lenguaje de IA', 'Una mirada a los modelos matemáticos de la IA y los límites de la comparación con el cerebro humano.'],
    ['Introduction aux modèles de langage', 'Un aperçu des modèles mathématiques de l’IA et des limites de la comparaison avec le cerveau humain.']
  ],
  'post/La3vTW9KBLwgTyZ80TWp': [
    ['Understand your data before using AI', 'Why understanding your data matters when evaluating an AI-generated summary.'],
    ['Comprende tus datos antes de usar IA', 'Por qué es importante conocer tus datos para evaluar un resumen generado por inteligencia artificial.'],
    ['Comprendre ses données avant de les confier à l’IA', 'Pourquoi la connaissance des données est essentielle pour évaluer une synthèse produite par l’IA.']
  ],
  'post/QQ6TRnBlamAtsx1iQKvS': [
    ['Building my interactive CV with Angular and Firebase', 'How I turned my résumé into a multilingual website for my experience, skills and projects.'],
    ['Mi CV interactivo con Angular y Firebase', 'Cómo convertí mi currículum en una web multilingüe con mi experiencia, habilidades y proyectos.'],
    ['Mon CV interactif avec Angular et Firebase', 'Comment j’ai transformé mon CV en site multilingue pour présenter mon parcours, mes compétences et mes projets.']
  ],
  'post/e1rrmaG5cXUb52IUMbfb': [
    ['Getting started with edge computing on Raspberry Pi', 'How adding interactivity to my Firebase website led me to build a Raspberry Pi backend.'],
    ['Mis primeros pasos con edge computing en Raspberry Pi', 'Cómo la idea de añadir interactividad a mi sitio en Firebase me llevó a crear un servidor en Raspberry Pi.'],
    ['Mes débuts en informatique en périphérie avec Raspberry Pi', 'Comment l’idée de rendre mon site Firebase interactif m’a amené à créer un serveur sur Raspberry Pi.']
  ],
  'post/qt07XaSXzPINym4Pi3mh': [
    ['Client-side printing with pdfMake', 'Generating PDFs in the browser and deciding which tasks belong on the client.'],
    ['Impresión del lado del cliente con pdfMake', 'Cómo generar PDF en el navegador y decidir qué tareas corresponden al cliente.'],
    ['Impression côté client avec pdfMake', 'Générer des PDF dans le navigateur et répartir les tâches entre le client et le serveur.']
  ],
  'post/wu34hSVe5DJrOxwzyOit': [
    ['Planning for project growth', 'A step-by-step look at scalability and the limits of a growing project.'],
    ['Planificar el crecimiento de un proyecto', 'Una mirada paso a paso a la escalabilidad y los límites de un proyecto en crecimiento.'],
    ['Planifier la croissance d’un projet', 'Une réflexion sur les étapes de croissance d’un projet, ses limites et sa capacité à évoluer.']
  ]
};

export function preview(path: string, lang: string, title = '', summary = '', image = '') {
  const i = languages.indexOf(lang);
  const [name, description] = copy[path]?.[i] ?? [title, summary.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 165)];
  const url = origin + '/' + lang + '/' + path;
  const article = path.startsWith('post/');
  const cover = path === 'projects/hms' ? origin + '/assets/img/projects/hms/dashboard.png'
    : /^https:\/\/firebasestorage\.googleapis\.com\//.test(image) ? image : origin + '/assets/img/pic.jpg';
  const heading = name + ' | German Herrera';
  return {
    name, description, url, heading,
    tags: {
      description, 'og:title': heading, 'og:description': description, 'og:url': url,
      'og:type': article ? 'article' : 'website', 'og:site_name': 'German Herrera',
      'og:locale': ['en_CA', 'es_CO', 'fr_CA'][i], 'og:image': cover,
      'twitter:card': cover.endsWith('/pic.jpg') ? 'summary' : 'summary_large_image',
      'twitter:title': heading, 'twitter:description': description, 'twitter:image': cover
    },
    links: [url, ...languages.map(l => origin + '/' + l + '/' + path), origin + '/' + path]
  };
}

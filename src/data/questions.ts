import { Question } from '../types';

export const OS_QUESTIONS: Question[] = [
  {
    id: 'perm_1',
    category: 'permisos',
    difficulty: 'fácil',
    title: 'Ataque de Escalada del Bit SUID',
    scenario: 'Durante una auditoría de seguridad en un servidor Linux, encuentras un binario compilado propiedad de root que tiene asignado el bit SUID (Set Owner User ID) activo y permisos de lectura/escritura pública. ¿Por qué representa esto un peligro extremo para el sistema operativo?',
    options: [
      'Cualquier usuario que ejecute el binario lo hará con privilegios de administrador (root), lo que podría permitir una escalada de privilegios si el binario tiene fallos o comandos inyectables.',
      'El binario consumirá la mitad de la memoria RAM disponible al lanzarlo.',
      'Previene que el firewall de red bloquee los puertos de datos entrantes.',
      'Hará que los archivos compartidos por Samba sean accesibles desde sistemas macOS.'
    ],
    correctAnswerIndex: 0,
    explanation: 'El bit SUID permite que un usuario común ejecute un programa con los privilegios del propietario del archivo. Si el propietario es root y el ejecutable tiene debilidades o permite manipulación externa (ej. llamadas a ejecutables externos no sanitizados), un atacante puede explotarlo para obtener un interprete de comandos como root.',
    points: 100
  },
  {
    id: 'proc_1',
    category: 'procesos',
    difficulty: 'medio',
    title: 'Mitigación de Desbordamiento de Búfer: ASLR',
    scenario: 'Un servicio en segundo plano (daemon) recibe peticiones de red y tiene una vulnerabilidad de desbordamiento de pila (Stack Buffer Overflow). ¿Qué mecanismo del Kernel de un sistema operativo moderno dificulta al atacante redirigir el control del flujo del programa a una posición específica de memoria?',
    options: [
      'La memoria virtual paginada y segmentada básica.',
      'ASLR (Address Space Layout Randomization), que aleatoriza las direcciones clave del proceso como la pila, el montón y las bibliotecas.',
      'La tabla de procesos protegidos (Protected Thread Descriptor).',
      'El protocolo ICMP habilitado en el kernel.'
    ],
    correctAnswerIndex: 1,
    explanation: 'ASLR (Address Space Layout Randomization) altera al azar las posiciones de memoria del espacio de direcciones de un proceso. Esto hace casi imposible para el atacante predecir con exactitud hacia qué dirección de memoria saltar para ejecutar su "payload" inyectado, convirtiendo un exploit de control en un fallo de ejecución controlado (crash).',
    points: 150
  },
  {
    id: 'red_1',
    category: 'red',
    difficulty: 'fácil',
    title: 'Protección contra Escaneo de Puertos',
    scenario: 'Un atacante está enviando miles de paquetes TCP SYN a diferentes puertos de tu servidor web en ráfagas de microsegundos para mapear los servicios del sistema operativo (Port Scanning). ¿Cuál es la primera línea de defensa del sistema operativo para bloquear esta actividad?',
    options: [
      'Configurar cifrado TLS en el puerto 443 del servidor web.',
      'Desconectar temporalmente el disco duro secundario.',
      'Configurar reglas en el Firewall local (iptables / ufw) para bloquear el tráfico excesivo o usar herramientas activas como Fail2ban.',
      'Cambiar el nombre de usuario administrador de "root" a "sysadmin".'
    ],
    correctAnswerIndex: 2,
    explanation: 'El Firewall del sistema operativo (gestionado con iptables/nftables/ufw en Linux) es el encargado de filtrar el tráfico de red antes de que llegue a los sockets de servicio. Configurar límites de conexiones por minuto y usar preventivos de intrusión rápidos (como fail2ban) bloquea inmediatamente la IP hostil.',
    points: 100
  },
  {
    id: 'malware_1',
    category: 'malware',
    difficulty: 'difícil',
    title: 'Evasión de Antivirus por "Process Hollowing"',
    scenario: 'Detectas un proceso legítimo de Windows (svchost.exe) consumiendo recursos inusuales y estableciendo conexiones sospechosas. Sospechas de "Process Hollowing" (Vaciado de Proceso). ¿En qué consiste esta técnica de evasión?',
    options: [
      'El atacante borra el archivo ejecutable original del disco para ahorrar espacio.',
      'Cargar un proceso del sistema en estado suspendido, vaciar su código ejecutable en memoria reescribiéndolo con código malicioso (payload), y reanudar el proceso camuflado.',
      'Inundar el registro del sistema con entradas vacías para confundir a los analistas de kernel.',
      'Ocultar la tarjeta de red usando controladores de nivel 3 falsificados.'
    ],
    correctAnswerIndex: 1,
    explanation: 'Process Hollowing es una técnica avanzada donde un atacante lanza un subproceso benigno (ej. svchost.exe o explorer.exe) en estado suspendido, desasocia su código original de la memoria, inyecta su propio código malicioso adentro, y reanuda el hilo del proceso. Para las herramientas de monitoreo corrientes, parece ser el proceso original de confianza.',
    points: 200
  },
  {
    id: 'perm_2',
    category: 'permisos',
    difficulty: 'medio',
    title: 'Control de Acceso Discrecional (DAC) vs Obligatorio (MAC)',
    scenario: 'En un sistema de alta seguridad gubernamental, la filtración de un archivo no debe ser posible incluso si el propio creador y propietario del archivo decide erróneamente otorgar permisos de lectura global ("chmod 777"). ¿Qué modelo de control de acceso implementan sistemas operativos seguros como SELinux para evitar esto?',
    options: [
      'DAC (Discretionary Access Control).',
      'MAC (Mandatory Access Control), donde el kernel impone políticas globales obligatorias basadas en etiquetas de confidencialidad y roles.',
      'RBAC (Rule-Based Authentication Credentials).',
      'Umask automático dinámico.'
    ],
    correctAnswerIndex: 1,
    explanation: 'Bajo MAC (Mandatory Access Control), la política del sistema decidida por el administrador del kernel prevalece sobre los deseos del propio dueño del recurso. Aunque el usuario use "chmod 777" o comparta el archivo, la etiqueta de SELinux/AppArmor impedirá el acceso a los procesos que no posean el rol o credencial explícita aprobada por el kernel.',
    points: 150
  },
  {
    id: 'general_1',
    category: 'general',
    difficulty: 'medio',
    title: 'La Vulnerabilidad de Spectre y Meltdown',
    scenario: 'Hace unos años se descubrieron fallas críticas de diseño a nivel de procesadores que permitían a un proceso de usuario sin privilegios leer la memoria secreta del propio Kernel u otros procesos. ¿De qué raíz de diseño de hardware se originaron estas vulnerabilidades?',
    options: [
      'De la velocidad de rotación excesiva del cooler del procesador.',
      'De la Ejecución Especulativa y predicción de saltos de la CPU, que dejaba rastros en el caché que podían medirse temporalmente (canales laterales de tiempo).',
      'De un error en la tabla de interrupciones del teclado numérico.',
      'De la falta de cifrado AES en el canal SATA de los discos de estado sólido.'
    ],
    correctAnswerIndex: 1,
    explanation: 'Spectre y Meltdown explotaron la "ejecución especulativa", una técnica que usan las CPUs modernas para predecir qué instrucciones se ejecutarán después a fin de acelerar la velocidad del procesador. Al descartar ráfagas especulativas inválidas, la memoria quedaba cargada sutilmente en la memoria caché, permitiendo lecturas indirectas de datos altamente sensibles como contraseñas usando técnicas de canal lateral.',
    points: 150
  },
  {
    id: 'malware_2',
    category: 'malware',
    difficulty: 'medio',
    title: 'Rootkits en Espacio de Kernel vs Espacio de Usuario',
    scenario: 'Un atacante ha comprometido el sistema operativo e instalado un malware de tipo "Rootkit". Al intentar analizarlo, el análisis con comandos como "ls", "ps" o "netstat" no reporta ninguna anomalía ni archivos sospechosos. ¿Por qué ocurre esto?',
    options: [
      'El Rootkit ha ralentizado el disco de manera que los comandos expiran.',
      'El Rootkit modifica las llamadas al sistema (syscalls) o altera las librerías dinámicas del sistema para filtrar y ocultar selectivamente su presencia antes de entregar los resultados al usuario.',
      'El antivirus eliminó los comandos de inspección pensando que eran virus.',
      'El sistema de archivos se ha formateado a modo solo lectura.'
    ],
    correctAnswerIndex: 1,
    explanation: 'Los Rootkits de nivel kernel interceptan las llamadas al sistema que hacen herramientas comunes para solicitar al kernel la lista de procesos, conexiones de red o archivos. Al interceptar una syscall (como fork o readdir), eliminan sutilmente cualquier rastro de sí mismos antes de devolver el resultado al comando consultor, haciéndolos invisibles a los ojos de herramientas corrientes.',
    points: 180
  },
  {
    id: 'perm_3',
    category: 'permisos',
    difficulty: 'medio',
    title: 'La directiva "PermitRootLogin" en SSH',
    scenario: 'Estás hardeneding (asegurando) un servidor recién instalado de producción. En el archivo "/etc/ssh/sshd_config", decides configurar la línea "PermitRootLogin no". ¿Cuál es el principal beneficio de seguridad de esta acción?',
    options: [
      'Previene ataques de denegación de servicio por ICMP.',
      'Obliga a los administradores a autenticarse primero con su usuario individual rastreable antes de escalar con "sudo", impidiendo ataques directos de fuerza bruta automatizados contra el usuario "root".',
      'Desactiva el comando ping en la interfaz de bucle local.',
      'Cifra los correos que se envían desde la cuenta local.'
    ],
    correctAnswerIndex: 1,
    explanation: 'Permitir el login SSH directo del usuario "root" expone al sistema a ataques de fuerza bruta masiva en todo el mundo porque todo atacante sabe que la cuenta "root" existe por defecto. Bloquear su ingreso directo exige conocer un nombre de usuario particular primero, y además garantiza que todas las acciones elevadas queden con registro rastreable en los logs (journald/syslog).',
    points: 120
  },
  {
    id: 'proc_2',
    category: 'procesos',
    difficulty: 'difícil',
    title: 'Ataque de Carrera (Race Condition: TOCTOU)',
    scenario: 'Un programa con privilegios de administrador verifica si un usuario tiene permisos de escritura en un archivo temporal ("/tmp/data"). Un par de milisegundos después de comprobar los permisos con éxito, abre el archivo y escribe en él. Un atacante se aprovecha creando un enlace simbólico entre la comprobación y la escritura. ¿Cómo se conoce este ataque?',
    options: [
      'Desbordamiento de Montón (Heap Overflow).',
      'TOCTOU (Time-of-Check to Time-of-Use), que es una condición de carrera contra intervalos de verificación del Kernel.',
      'Inyección de Consultas del Kernel.',
      'Secuestro de Cargador de Arranque (GRUB hijacking).'
    ],
    correctAnswerIndex: 1,
    explanation: 'TOCTOU (Time-of-Check to Time-of-Use) es una clase de fallo de condición de carrera. Ocurre cuando se pasa un intervalo entre que un sistema operativo o programa comprueba una condición de seguridad de archivo y el momento en que aplica la acción. Un atacante puede suplantar el archivo con un enlace a archivos del sistema (como /etc/passwd) en esa diminuta fracción de tiempo.',
    points: 200
  },
  {
    id: 'red_2',
    category: 'red',
    difficulty: 'fácil',
    title: 'Riesgos de Protocolos en Texto Plano',
    scenario: 'Tu equipo está administrando un servidor remoto por medio de un puerto abierto y notas que usan "Telnet" (puerto 23) en lugar de "SSH" (puerto 22). ¿Qué riesgo de confidencialidad crítica comporta Telnet?',
    options: [
      'Telnet no comprueba los metadatos de la tarjeta de sonido de la pc remota.',
      'Telnet transmite las credenciales de usuario y todo el contenido de la sesión en texto claro y plano por la red, facilitando que cualquier intruso capture la sesión con un Sniffer (ej. Wireshark).',
      'La pantalla del terminal parpadea de color azul intermitente.',
      'No permite configurar pantallas táctiles remotas.'
    ],
    correctAnswerIndex: 1,
    explanation: 'Telnet fue diseñado en una época sin criptografía nativa de nivel de transporte. Todo lo que digitas (usuario, contraseña de administrador o comandos) se envía por la red sin cifrar. Cualquiera en el mismo nodo WiFi, red LAN o routers intermediarios puede husmear el tráfico plano usando analizadores de paquetes.',
    points: 100
  },
  {
    id: 'general_2',
    category: 'general',
    difficulty: 'difícil',
    title: 'Amenaza Persistente Avanzada y UEFI Rootkits',
    scenario: 'Has reinstalado por completo el sistema operativo Linux/Windows de un servidor infectado tras formatear el disco duro a bajo nivel, pero notas con alarma que el malware vuelve a aparecer casi de inmediato en el kernel al arrancar, sin que el servidor se conecte a internet. ¿Dónde reside este malware persistentemente?',
    options: [
      'En los registros del chip BIOS/UEFI de la placa base (Firmware Rootkit).',
      'En la memoria RAM estática de las teclas multimedia.',
      'En las pegatinas del fabricante pegadas afuera del gabinete.',
      'En los transformadores internos de la fuente de alimentación.'
    ],
    correctAnswerIndex: 0,
    explanation: 'Los "Firmware Rootkits" o "UEFI Rootkits" residen directamente instalados ilegalmente en el firmware no volátil de la placa madre (SPI Flash). Dado que se ejecutan antes del propio gestor de arranque y antes de que se inicie el sistema operativo, pueden reinyectar código malicioso en los archivos del sistema del disco, incluso si este ha sido completamente formateado e instalado de cero.',
    points: 220
  },
  {
    id: 'proc_3',
    category: 'procesos',
    difficulty: 'medio',
    title: 'Ataques de Inundación de Procesos (Fork Bomb)',
    scenario: 'Un usuario ejecuta un script malicioso local de una línea en Bash: `:(){ :|:& };:`. En pocos segundos, la consola se congela, bloqueando el sistema y dejándolo sin responder a ningún comando nuevo. ¿Qué ha ocurrido estructuralmente en el sistema operativo?',
    options: [
      'El script dañó físicamente la memoria del disco SSD de almacenamiento.',
      'Ha lanzado una "Bomba de Procesos" (Fork Bomb) creando infinitamente duplicados de sí mismo de manera exponencial, saturando la tabla de procesos del Kernel hasta dejarlo sin espacio para nuevos hilos.',
      'Estableció una conexión satelital para descargar archivos corruptos.',
      'Ha invertido la polaridad de las interrupciones IRQ de la placa física.'
    ],
    correctAnswerIndex: 1,
    explanation: 'El script es una definición recursiva en Bash que se llama a sí misma y canaliza su propia salida a otra instancia levantándola en segundo plano (forking). Esto satura rápidamente el límite máximo de procesos habilitados en el sistema operativo (`/proc/sys/kernel/pid_max` o los límites del shell `ulimit`), imposibilitando incluso lanzar un terminal administrativo para matarlos.',
    points: 140
  }
];

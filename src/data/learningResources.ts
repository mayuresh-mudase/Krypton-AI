import type {
  LearningResourceRef,
  ResourceCareerCategory,
} from "@/types";

export const RESOURCE_CAREER_CATEGORIES: ResourceCareerCategory[] = [
  "Programming",
  "Embedded Systems",
  "Electronics",
  "VLSI and Semiconductor",
  "PCB Design",
  "IoT",
  "Software Development",
  "AI and Machine Learning",
  "Data Science",
  "Cloud Computing",
  "Cybersecurity",
];

export const CURATED_LEARNING_RESOURCES: LearningResourceRef[] = [
  {
    id: "res-cppref",
    name: "C & C++ Standard Reference",
    title: "C & C++ Standard Reference",
    provider: "cppreference.com",
    topicCovered: "C pointers, memory, bitwise operations, and modern C++",
    description:
      "Authoritative reference covering C and C++ language semantics, memory model, bitwise operators, and STL containers.",
    relatedSkill: "C / Embedded C++",
    careerCategory: "Programming",
    difficultyLevel: "Intermediate",
    url: "https://en.cppreference.com/w/",
    isFree: true,
    resourceType: "Reference",
    verificationStatus: "verified",
    tags: ["c", "c++", "embedded", "firmware", "dsa", "programming"],
  },
  {
    id: "res-python",
    name: "Official Python 3 Documentation",
    title: "Official Python 3 Documentation",
    provider: "Python Software Foundation",
    topicCovered: "Python language fundamentals, standard library, and test automation",
    description:
      "Complete Python 3 tutorial, standard library reference, unittest framework, and typing modules.",
    relatedSkill: "Python",
    careerCategory: "Programming",
    difficultyLevel: "Beginner",
    url: "https://docs.python.org/3/",
    isFree: true,
    resourceType: "Official Docs",
    verificationStatus: "verified",
    tags: ["python", "automation", "testing", "data", "ai", "ml", "programming"],
  },
  {
    id: "res-ts",
    name: "TypeScript Handbook",
    title: "TypeScript Handbook",
    provider: "Microsoft TypeScript",
    topicCovered: "Static types, generics, interfaces, and strict compiler checks",
    description:
      "Official guide to static typing, narrowing, generics, and building type-safe applications.",
    relatedSkill: "TypeScript",
    careerCategory: "Programming",
    difficultyLevel: "Beginner",
    url: "https://www.typescriptlang.org/docs/handbook/intro.html",
    isFree: true,
    resourceType: "Official Docs",
    verificationStatus: "verified",
    tags: ["typescript", "javascript", "software", "full-stack", "programming"],
  },
  {
    id: "res-freertos",
    name: "FreeRTOS Official Documentation",
    title: "Mastering the FreeRTOS Real Time Kernel",
    provider: "FreeRTOS / AWS",
    topicCovered: "RTOS tasks, queues, mutexes, semaphores, and ISR handling",
    description:
      "Official FreeRTOS kernel guide covering deterministic scheduling, inter-task queues, mutexes, and interrupt safety.",
    relatedSkill: "FreeRTOS",
    careerCategory: "Embedded Systems",
    difficultyLevel: "Intermediate",
    url: "https://www.freertos.org/Documentation/RTOS_book.html",
    isFree: true,
    resourceType: "Official Docs",
    verificationStatus: "verified",
    tags: ["freertos", "rtos", "embedded", "firmware"],
  },
  {
    id: "res-stm32",
    name: "STM32 MCU Documentation & Wiki",
    title: "STM32 MCU Documentation & Wiki",
    provider: "STMicroelectronics",
    topicCovered: "ARM Cortex-M HAL, GPIO, DMA, SPI, I2C, and UART setup",
    description:
      "Official STMicroelectronics wiki detailing ARM Cortex-M bring-up, peripheral HAL drivers, DMA, and debugging.",
    relatedSkill: "STM32 & ARM Cortex-M",
    careerCategory: "Embedded Systems",
    difficultyLevel: "Intermediate",
    url: "https://wiki.st.com/stm32mcu/wiki/Main_Page",
    isFree: true,
    resourceType: "Official Docs",
    verificationStatus: "verified",
    tags: ["stm32", "arm", "embedded", "spi", "i2c", "uart", "firmware"],
  },
  {
    id: "res-mit-circuits",
    name: "Circuits and Electronics (6.002)",
    title: "Circuits and Electronics (MIT 6.002)",
    provider: "MIT OpenCourseWare",
    topicCovered: "Analog circuit analysis, op-amps, MOSFETs, and frequency response",
    description:
      "University lecture notes and problem sets covering lumped circuit abstraction, MOSFET switches, amplifiers, and filters.",
    relatedSkill: "Analog & Digital Electronics",
    careerCategory: "Electronics",
    difficultyLevel: "Beginner",
    url: "https://ocw.mit.edu/courses/6-002-circuits-and-electronics-spring-2007/",
    isFree: true,
    resourceType: "Course",
    verificationStatus: "verified",
    tags: ["electronics", "analog", "circuits", "ltspice", "semiconductor"],
  },
  {
    id: "res-hdlbits",
    name: "HDLBits Verilog Practice Sets",
    title: "HDLBits Verilog Practice Sets",
    provider: "HDLBits",
    topicCovered: "Combinational/sequential Verilog HDL, FSMs, and testbenches",
    description:
      "Interactive browser-based Verilog HDL problem sets from basic gates to finite state machines and counters.",
    relatedSkill: "Verilog & RTL Design",
    careerCategory: "VLSI and Semiconductor",
    difficultyLevel: "Intermediate",
    url: "https://hdlbits.01xz.net/wiki/Main_Page",
    isFree: true,
    resourceType: "Interactive Practice",
    verificationStatus: "verified",
    tags: ["verilog", "systemverilog", "vlsi", "fpga", "rtl", "digital"],
  },
  {
    id: "res-kicad",
    name: "KiCad Official User Documentation",
    title: "KiCad Official User Documentation",
    provider: "KiCad Project",
    topicCovered: "Schematic capture, footprint design, 4-layer PCB layout, and Gerber export",
    description:
      "Complete KiCad manual covering schematic rules, footprint libraries, PCB routing, DRC, and Gerber fabrication output.",
    relatedSkill: "KiCad & PCB Layout",
    careerCategory: "PCB Design",
    difficultyLevel: "Beginner",
    url: "https://docs.kicad.org/",
    isFree: true,
    resourceType: "Official Docs",
    verificationStatus: "verified",
    tags: ["kicad", "pcb", "hardware", "schematic", "electronics"],
  },
  {
    id: "res-espressif",
    name: "ESP-IDF Programming Guide",
    title: "ESP-IDF IoT Programming Guide",
    provider: "Espressif Systems",
    topicCovered: "ESP32 Wi-Fi, BLE, MQTT, low-power sleep, and peripherals",
    description:
      "Vendor documentation for ESP32 IoT edge nodes: Wi-Fi provisioning, BLE GATT, MQTT TLS telemetry, and deep sleep.",
    relatedSkill: "ESP32 & IoT Protocols",
    careerCategory: "IoT",
    difficultyLevel: "Intermediate",
    url: "https://docs.espressif.com/projects/esp-idf/en/stable/esp32/",
    isFree: true,
    resourceType: "Official Docs",
    verificationStatus: "verified",
    tags: ["esp32", "iot", "mqtt", "ble", "embedded"],
  },
  {
    id: "res-react",
    name: "React Official Learn Guide",
    title: "React Official Learn Guide",
    provider: "Meta Open Source",
    topicCovered: "Components, state management, hooks, and UI composition",
    description:
      "Interactive official React curriculum teaching declarative UI, state architecture, effects, and custom hooks.",
    relatedSkill: "React",
    careerCategory: "Software Development",
    difficultyLevel: "Beginner",
    url: "https://react.dev/learn",
    isFree: true,
    resourceType: "Interactive Practice",
    verificationStatus: "verified",
    tags: ["react", "full-stack", "frontend", "web", "software"],
  },
  {
    id: "res-nextjs",
    name: "Next.js App Router Documentation",
    title: "Next.js App Router Documentation",
    provider: "Vercel",
    topicCovered: "App Router, Server Components, Route Handlers, and deployment",
    description:
      "Official Next.js docs covering server/client boundaries, API route handlers, caching, and production builds.",
    relatedSkill: "Next.js",
    careerCategory: "Software Development",
    difficultyLevel: "Intermediate",
    url: "https://nextjs.org/docs",
    isFree: true,
    resourceType: "Official Docs",
    verificationStatus: "verified",
    tags: ["next.js", "full-stack", "software", "web"],
  },
  {
    id: "res-mdn",
    name: "MDN Web Docs — HTTP & Web APIs",
    title: "MDN Web Docs — HTTP & Web APIs",
    provider: "Mozilla",
    topicCovered: "HTTP protocols, REST APIs, headers, security, and web standards",
    description:
      "Industry-standard web engineering documentation on HTTP methods, status codes, CORS, and REST API design.",
    relatedSkill: "TCP/IP & HTTP",
    careerCategory: "Software Development",
    difficultyLevel: "Beginner",
    url: "https://developer.mozilla.org/en-US/docs/Web/HTTP",
    isFree: true,
    resourceType: "Reference",
    verificationStatus: "verified",
    tags: ["http", "api", "web", "networking", "software"],
  },
  {
    id: "res-git",
    name: "Pro Git Book (Official Free Edition)",
    title: "Pro Git Book (Official Free Edition)",
    provider: "Git SCM",
    topicCovered: "Branching, rebasing, pull requests, and collaborative workflows",
    description:
      "Comprehensive free book explaining Git internals, branching models, conflict resolution, and team workflows.",
    relatedSkill: "Git & GitHub",
    careerCategory: "Software Development",
    difficultyLevel: "Beginner",
    url: "https://git-scm.com/book/en/v2",
    isFree: true,
    resourceType: "Reference",
    verificationStatus: "verified",
    tags: ["git", "tools", "interview", "portfolio", "software"],
  },
  {
    id: "res-pytorch",
    name: "PyTorch Official Tutorials",
    title: "PyTorch Official Tutorials",
    provider: "PyTorch Foundation",
    topicCovered: "Tensors, autograd, neural networks, and model evaluation",
    description:
      "Hands-on tutorials covering tensor operations, custom Datasets, neural network training loops, and deployment.",
    relatedSkill: "PyTorch",
    careerCategory: "AI and Machine Learning",
    difficultyLevel: "Intermediate",
    url: "https://pytorch.org/tutorials/",
    isFree: true,
    resourceType: "Tutorial",
    verificationStatus: "verified",
    tags: ["pytorch", "ai", "ml", "deep learning"],
  },
  {
    id: "res-sklearn",
    name: "Scikit-Learn User Guide",
    title: "Scikit-Learn User Guide",
    provider: "Scikit-Learn",
    topicCovered: "Supervised learning, cross-validation, pipelines, and metrics",
    description:
      "Detailed guide on feature pipelines, model selection, cross-validation, and classification/regression metrics.",
    relatedSkill: "Scikit-Learn",
    careerCategory: "AI and Machine Learning",
    difficultyLevel: "Intermediate",
    url: "https://scikit-learn.org/stable/user_guide.html",
    isFree: true,
    resourceType: "Official Docs",
    verificationStatus: "verified",
    tags: ["scikit-learn", "ml", "data science", "ai"],
  },
  {
    id: "res-pandas",
    name: "Pandas Getting Started & User Guide",
    title: "Pandas Getting Started & User Guide",
    provider: "PyData",
    topicCovered: "DataFrames, cleaning, grouping, time series, and EDA",
    description:
      "Official tutorials on tabular manipulation, missing-data cleanup, group aggregations, and exploratory analysis.",
    relatedSkill: "Pandas & NumPy",
    careerCategory: "Data Science",
    difficultyLevel: "Beginner",
    url: "https://pandas.pydata.org/docs/getting_started/index.html",
    isFree: true,
    resourceType: "Official Docs",
    verificationStatus: "verified",
    tags: ["pandas", "data science", "data analyst", "python"],
  },
  {
    id: "res-postgres",
    name: "PostgreSQL Official Tutorial & Docs",
    title: "PostgreSQL Official Tutorial & Docs",
    provider: "PostgreSQL Global Development Group",
    topicCovered: "Relational schemas, joins, window functions, CTEs, and indexing",
    description:
      "Authoritative guide to SQL querying, relational modeling, analytical window functions, and performance indexing.",
    relatedSkill: "SQL",
    careerCategory: "Data Science",
    difficultyLevel: "Beginner",
    url: "https://www.postgresql.org/docs/current/tutorial.html",
    isFree: true,
    resourceType: "Official Docs",
    verificationStatus: "verified",
    tags: ["sql", "postgresql", "database", "data", "backend"],
  },
  {
    id: "res-docker",
    name: "Docker Official Getting Started Guide",
    title: "Docker Official Getting Started Guide",
    provider: "Docker",
    topicCovered: "Dockerfiles, multi-stage builds, containers, and Docker Compose",
    description:
      "Step-by-step containerization guide covering image layering, networking, volumes, and Compose stacks.",
    relatedSkill: "Docker",
    careerCategory: "Cloud Computing",
    difficultyLevel: "Beginner",
    url: "https://docs.docker.com/get-started/",
    isFree: true,
    resourceType: "Tutorial",
    verificationStatus: "verified",
    tags: ["docker", "devops", "cloud", "containers"],
  },
  {
    id: "res-k8s",
    name: "Kubernetes Basics Tutorial",
    title: "Kubernetes Basics Tutorial",
    provider: "CNCF / Kubernetes",
    topicCovered: "Pods, deployments, services, health probes, and scaling",
    description:
      "Official Kubernetes walkthrough covering cluster architecture, pod deployments, service exposure, and rolling updates.",
    relatedSkill: "Kubernetes",
    careerCategory: "Cloud Computing",
    difficultyLevel: "Advanced",
    url: "https://kubernetes.io/docs/tutorials/kubernetes-basics/",
    isFree: true,
    resourceType: "Tutorial",
    verificationStatus: "verified",
    tags: ["kubernetes", "devops", "cloud"],
  },
  {
    id: "res-gh-actions",
    name: "GitHub Actions Documentation",
    title: "GitHub Actions CI/CD Documentation",
    provider: "GitHub",
    topicCovered: "CI/CD workflows, automated testing, and deployment pipelines",
    description:
      "Official documentation for building automated lint, test, container build, and deploy pipelines.",
    relatedSkill: "CI/CD Pipelines",
    careerCategory: "Cloud Computing",
    difficultyLevel: "Intermediate",
    url: "https://docs.github.com/en/actions",
    isFree: true,
    resourceType: "Official Docs",
    verificationStatus: "verified",
    tags: ["ci/cd", "git", "github", "devops", "testing"],
  },
  {
    id: "res-aws",
    name: "AWS Documentation & Cloud Getting Started",
    title: "AWS Documentation Hub",
    provider: "Amazon Web Services",
    topicCovered: "IAM least-privilege, compute, VPC networking, and cloud basics",
    description:
      "Official AWS service documentation for IAM policies, compute, storage, and secure VPC architectures.",
    relatedSkill: "AWS",
    careerCategory: "Cloud Computing",
    difficultyLevel: "Intermediate",
    url: "https://docs.aws.amazon.com/",
    isFree: true,
    resourceType: "Official Docs",
    verificationStatus: "verified",
    tags: ["aws", "cloud", "iam", "devops"],
  },
  {
    id: "res-portswigger",
    name: "PortSwigger Web Security Academy",
    title: "PortSwigger Web Security Academy",
    provider: "PortSwigger",
    topicCovered: "OWASP vulnerabilities, SQLi, XSS, authentication, and AppSec labs",
    description:
      "Free interactive application security training covering SQL injection, XSS, CSRF, broken access control, and API security.",
    relatedSkill: "Web & API Security",
    careerCategory: "Cybersecurity",
    difficultyLevel: "Intermediate",
    url: "https://portswigger.net/web-security",
    isFree: true,
    resourceType: "Interactive Practice",
    verificationStatus: "verified",
    tags: ["cybersecurity", "owasp", "security", "web"],
  },
  {
    id: "res-linux",
    name: "The Linux Command Line (Free Reference)",
    title: "Linux Command Line for Beginners",
    provider: "Ubuntu / Canonical Tutorials",
    topicCovered: "Shell scripting, file permissions, processes, and networking tools",
    description:
      "Practical Linux fundamentals covering file permissions, process inspection, pipes, and shell diagnostics.",
    relatedSkill: "Linux / Bash",
    careerCategory: "Cybersecurity",
    difficultyLevel: "Beginner",
    url: "https://ubuntu.com/tutorials/command-line-for-beginners",
    isFree: true,
    resourceType: "Tutorial",
    verificationStatus: "verified",
    tags: ["linux", "bash", "shell", "devops", "embedded", "security"],
  },
];

export function findResourcesForTopics(
  keywords: string[],
  track: "hardware" | "software",
  limit = 2
): LearningResourceRef[] {
  const lowerKeys = keywords.map((k) => k.toLowerCase());

  return CURATED_LEARNING_RESOURCES.map((res) => {
    let score = 0;
    for (const kw of lowerKeys) {
      if (
        res.tags.some((t) => kw.includes(t) || t.includes(kw)) ||
        res.topicCovered.toLowerCase().includes(kw) ||
        res.name.toLowerCase().includes(kw)
      ) {
        score += 3;
      }
    }
    if (
      track === "hardware" &&
      res.tags.some((t) =>
        ["embedded", "pcb", "vlsi", "electronics", "c"].includes(t)
      )
    ) {
      score += 1;
    }
    if (
      track === "software" &&
      res.tags.some((t) =>
        ["software", "full-stack", "ai", "cloud", "sql"].includes(t)
      )
    ) {
      score += 1;
    }
    return { res, score };
  })
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((item) => item.res);
}

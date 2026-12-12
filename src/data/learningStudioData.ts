import type {
  DifficultyLevel,
  FlashcardItem,
  OccupationalProfile,
  PersonalizedRoadmap,
  PracticalExerciseItem,
  SelectedTargetCareer,
  StudioAssessmentQuestion,
} from "@/types";

export const DEMO_FLASHCARDS: FlashcardItem[] = [
  {
    id: "fc-demo-1",
    question: "Why must shared variables modified inside an ISR be declared `volatile` in C/C++?",
    answer:
      "The `volatile` keyword prevents the compiler from caching the variable in a CPU register across reads, ensuring every access reads/writes the actual memory address.",
    explanation:
      "Without `volatile`, compiler optimization (-O2) can hoist a flag read out of a polling loop, causing missed interrupt events. Note: `volatile` does not guarantee atomicity for multi-byte operations.",
    topic: "Embedded C & Interrupts",
    competency: "C / Embedded C++",
    difficulty: "Intermediate",
    origin: "demo_sample",
  },
  {
    id: "fc-demo-2",
    question: "What is the key electrical difference between SPI and I2C buses?",
    answer:
      "SPI uses push-pull drivers with separate MOSI/MISO/SCLK/CS lines (full-duplex, higher speed), whereas I2C uses open-drain SDA/SCL lines with pull-up resistors and 7/10-bit addressing.",
    explanation:
      "Because I2C is open-drain, devices only pull lines low and rely on external pull-up resistors for rising edges, limiting bus capacitance and speed compared to SPI.",
    topic: "Communication Protocols",
    competency: "SPI / I2C / UART Protocols",
    difficulty: "Beginner",
    origin: "demo_sample",
  },
  {
    id: "fc-demo-3",
    question: "In FreeRTOS, why should you avoid calling `xQueueSend()` directly inside an Interrupt Service Routine?",
    answer:
      "Standard blocking RTOS APIs can attempt to yield or block the calling context; inside an ISR you must use the interrupt-safe variant `xQueueSendFromISR()`.",
    explanation:
      "ISRs do not have a task control block to block upon. `FromISR` variants accept a `pxHigherPriorityTaskWoken` flag to request a context switch safely upon ISR exit.",
    topic: "FreeRTOS Synchronization",
    competency: "FreeRTOS",
    difficulty: "Intermediate",
    origin: "demo_sample",
  },
  {
    id: "fc-demo-4",
    question: "What is the purpose of a decoupling capacitor placed close to an IC's VCC and GND pins?",
    answer:
      "It supplies instantaneous high-frequency switching current locally, minimizing supply rail voltage droop and inductive ground bounce.",
    explanation:
      "Long PCB traces have parasitic inductance. Placing a 0.1 µF ceramic capacitor right next to the power pins keeps the high-frequency return loop as small as possible.",
    topic: "PCB & Electronics Fundamentals",
    competency: "KiCad / Schematic Capture",
    difficulty: "Beginner",
    origin: "demo_sample",
  },
  {
    id: "fc-demo-5",
    question: "What is the difference between a blocking (`=`) and non-blocking (`<=`) assignment in Verilog?",
    answer:
      "Blocking (`=`) executes sequentially and is recommended for combinational logic; non-blocking (`<=`) schedules all RHS evaluations before updating LHS at the end of the timestep, modeling flip-flops accurately.",
    explanation:
      "Using blocking assignments across clocked `always @(posedge clk)` blocks can introduce simulation-vs-synthesis race conditions.",
    topic: "Verilog RTL Design",
    competency: "Verilog / SystemVerilog",
    difficulty: "Intermediate",
    origin: "demo_sample",
  },
  {
    id: "fc-demo-6",
    question: "Why should parameterized queries or prepared statements always be used in SQL APIs?",
    answer:
      "They separate SQL structure from user-supplied values at the database driver/engine level, preventing SQL injection.",
    explanation:
      "String concatenation allows attacker input to alter query syntax. Parameterization ensures inputs are strictly treated as literal data.",
    topic: "Backend & Database Security",
    competency: "API & Database Design",
    difficulty: "Beginner",
    origin: "demo_sample",
  },
  {
    id: "fc-demo-7",
    question: "Why are multi-stage Dockerfiles preferred for production TypeScript/Next.js or Go deployments?",
    answer:
      "Multi-stage builds compile/bundle artifacts in a builder stage and copy only runtime assets into a minimal final image, reducing image size and attack surface.",
    explanation:
      "Compiler toolchains, devDependencies, and build caches are excluded from the runtime container, speeding up pulls and reducing CVE exposure.",
    topic: "Cloud & Containerization",
    competency: "Docker & Kubernetes",
    difficulty: "Intermediate",
    origin: "demo_sample",
  },
  {
    id: "fc-demo-8",
    question: "In machine learning evaluation, why is accuracy misleading on imbalanced classification datasets?",
    answer:
      "A naive model predicting only the majority class achieves high accuracy while failing completely on the rare positive class; precision, recall, F1, and PR-AUC reveal minority-class performance.",
    explanation:
      "For example, on a 99% negative fraud or fault dataset, predicting all-negative gives 99% accuracy with 0% recall.",
    topic: "AI & ML Evaluation",
    competency: "PyTorch / Scikit-Learn",
    difficulty: "Beginner",
    origin: "demo_sample",
  },
];

export function buildFlashcardsFromContext(params: {
  roadmap: PersonalizedRoadmap | null;
  selectedCareer: SelectedTargetCareer | null;
  careerProfile?: OccupationalProfile;
}): FlashcardItem[] {
  const dynamicCards: FlashcardItem[] = [];

  if (params.roadmap) {
    for (const day of params.roadmap.days.slice(0, 12)) {
      dynamicCards.push({
        id: `fc-rm-${day.dayNumber}`,
        question: `Day ${day.dayNumber} (${day.targetedCompetency}): What is the core objective of "${day.topic}"?`,
        answer: day.learningObjective,
        explanation: `${day.whyItMatters} Deliverable: ${day.expectedDeliverable.description}`,
        topic: day.topic,
        competency: day.targetedCompetency,
        difficulty: day.stageNumber <= 1 ? "Beginner" : day.stageNumber <= 3 ? "Intermediate" : "Advanced",
        origin: "roadmap",
      });
    }
  }

  const competencies =
    params.selectedCareer?.requiredCompetencies ??
    params.careerProfile?.essentialCompetencies ??
    [];

  for (const comp of competencies) {
    dynamicCards.push({
      id: `fc-comp-${comp.skill.toLowerCase().replace(/[^a-z0-9]/g, "-")}`,
      question: `How can you demonstrate Working/Strong Proficiency in "${comp.skill}" beyond listing it as a keyword?`,
      answer: comp.practicalDemoIdea,
      explanation: `Target level: ${comp.requiredLevel}/4 (${comp.category}). Krypton AI distinguishes verified project deliverables from self-reported skill lists.`,
      topic: comp.category,
      competency: comp.skill,
      difficulty: comp.requiredLevel >= 4 ? "Advanced" : "Intermediate",
      origin: "career_competency",
    });
  }

  return [...dynamicCards, ...DEMO_FLASHCARDS];
}

export const ASSESSMENT_TOPICS: string[] = [
  "Embedded C & Microcontrollers",
  "UART, SPI & I2C Protocols",
  "Electronics & PCB Fundamentals",
  "Verilog & Digital Logic",
  "TypeScript, React & Full-Stack APIs",
  "SQL, Data Modeling & Analytics",
  "Docker, Cloud & CI/CD",
  "AI/ML Evaluation & Python",
];

export const DEMO_ASSESSMENT_QUESTIONS: StudioAssessmentQuestion[] = [
  // Embedded C & Microcontrollers
  {
    id: "aq-emb-1",
    type: "single_choice",
    topic: "Embedded C & Microcontrollers",
    difficulty: "Beginner",
    prompt: "Which C storage/qualifier combination allows a local counter inside a function to retain its value across calls while staying scoped to that function?",
    options: ["extern int count", "static int count", "volatile int count", "register int count"],
    correctIndices: [1],
    explanation: "`static` on a local variable gives it static storage duration (persisting across calls) with block scope.",
    origin: "demo_sample",
  },
  {
    id: "aq-emb-2",
    type: "multiple_select",
    topic: "Embedded C & Microcontrollers",
    difficulty: "Intermediate",
    prompt: "Select ALL practices that keep an Interrupt Service Routine (ISR) safe and deterministic:",
    options: [
      "Keep ISR execution short and defer heavy processing to a task/flag",
      "Call blocking `printf()` or `malloc()` inside the ISR",
      "Use `FromISR` RTOS primitives when signaling queues or semaphores",
      "Mark shared ISR-to-main flags as `volatile`",
    ],
    correctIndices: [0, 2, 3],
    explanation: "ISRs must stay short, avoid non-reentrant heap/blocking calls like `malloc()` or `printf()`, use `FromISR` APIs, and declare shared flags `volatile`.",
    origin: "demo_sample",
  },
  {
    id: "aq-emb-3",
    type: "true_false",
    topic: "Embedded C & Microcontrollers",
    difficulty: "Beginner",
    prompt: "True or False: Using DMA to transfer SPI/ADC buffers reduces CPU intervention compared to byte-by-byte polling.",
    correctBoolean: true,
    explanation: "DMA controllers move data directly between peripherals and RAM, freeing the CPU until the transfer-complete interrupt fires.",
    origin: "demo_sample",
  },
  {
    id: "aq-emb-4",
    type: "short_answer",
    topic: "Embedded C & Microcontrollers",
    difficulty: "Intermediate",
    prompt: "Explain why a ring buffer (circular FIFO) is commonly used between a UART receive ISR and main application loop, and name one boundary condition you must guard.",
    expectedKeyPoints: ["head", "tail", "overflow", "full", "wrap", "atomic", "isr"],
    evaluationCriteria:
      "Should explain decoupling fast ISR byte arrival from slower main-loop parsing using head/tail indices, and mention guarding buffer full/overflow or wrap-around/concurrency.",
    explanation:
      "A ring buffer decouples bursty ISR arrivals from main-loop processing via read/write indices while avoiding dynamic allocation; you must guard full/overflow conditions and wrap-around.",
    origin: "demo_sample",
  },

  // UART, SPI & I2C Protocols
  {
    id: "aq-proto-1",
    type: "single_choice",
    topic: "UART, SPI & I2C Protocols",
    difficulty: "Beginner",
    prompt: "How many signal wires (excluding GND) does standard full-duplex SPI require for 1 master and 1 slave?",
    options: ["2 wires (SDA, SCL)", "3 wires (TX, RX, CLK)", "4 wires (MOSI, MISO, SCLK, CS)", "1 wire"],
    correctIndices: [2],
    explanation: "Standard 4-wire SPI uses MOSI, MISO, SCLK, and Chip Select (CS/SS).",
    origin: "demo_sample",
  },
  {
    id: "aq-proto-2",
    type: "multiple_select",
    topic: "UART, SPI & I2C Protocols",
    difficulty: "Intermediate",
    prompt: "Select ALL valid requirements for an I2C bus to function reliably:",
    options: [
      "Pull-up resistors on both SDA and SCL lines",
      "Unique 7-bit or 10-bit device addresses per bus node",
      "Shared common ground reference between master and slaves",
      "A dedicated Chip Select (CS) pin per slave device",
    ],
    correctIndices: [0, 1, 2],
    explanation: "I2C uses open-drain SDA/SCL pull-ups, unique addresses, and a common ground; CS pins belong to SPI, not I2C.",
    origin: "demo_sample",
  },
  {
    id: "aq-proto-3",
    type: "true_false",
    topic: "UART, SPI & I2C Protocols",
    difficulty: "Beginner",
    prompt: "True or False: Standard UART requires an explicit clock wire between transmitter and receiver.",
    correctBoolean: false,
    explanation: "UART is asynchronous; both ends agree on a matching baud rate and synchronize on the start bit.",
    origin: "demo_sample",
  },
  {
    id: "aq-proto-4",
    type: "short_answer",
    topic: "UART, SPI & I2C Protocols",
    difficulty: "Intermediate",
    prompt: "When debugging a non-responsive I2C sensor on a board bring-up, list 3 systematic checks you perform with a multimeter or logic analyzer.",
    expectedKeyPoints: ["pull-up", "address", "ack", "nack", "clock", "voltage", "power", "sda", "scl"],
    evaluationCriteria:
      "Should mention at least 3 concrete checks such as supply voltage/GND, pull-up resistor voltage on SDA/SCL, verifying 7-bit address vs datasheet, or inspecting ACK/NACK on a logic analyzer.",
    explanation:
      "Check power rails/ground, verify SDA/SCL idle high via pull-ups, confirm 7-bit vs 8-bit shifted address, and capture waveforms to inspect ACK/NACK bits.",
    origin: "demo_sample",
  },

  // Software & Full-Stack
  {
    id: "aq-sw-1",
    type: "single_choice",
    topic: "TypeScript, React & Full-Stack APIs",
    difficulty: "Beginner",
    prompt: "Which HTTP status code most accurately signals that a client sent an unsupported file type (e.g., .txt instead of .pdf/.docx)?",
    options: ["200 OK", "401 Unauthorized", "415 Unsupported Media Type", "500 Internal Server Error"],
    correctIndices: [2],
    explanation: "HTTP 415 explicitly indicates the server refuses the payload format/media type.",
    origin: "demo_sample",
  },
  {
    id: "aq-sw-2",
    type: "multiple_select",
    topic: "TypeScript, React & Full-Stack APIs",
    difficulty: "Intermediate",
    prompt: "Select ALL practices that improve reliability and security of a Next.js API route:",
    options: [
      "Keep secret API keys strictly in server-only modules without `NEXT_PUBLIC_` prefix",
      "Validate request payloads, lengths, and types before processing",
      "Return deterministic fallback errors instead of crashing with unhandled exceptions",
      "Trust client-supplied `isAdmin` flags without server verification",
    ],
    correctIndices: [0, 1, 2],
    explanation: "Server-only secrets, strict input validation, and structured error handling protect APIs; client authorization flags must never be trusted unverified.",
    origin: "demo_sample",
  },
  {
    id: "aq-sw-3",
    type: "true_false",
    topic: "TypeScript, React & Full-Stack APIs",
    difficulty: "Beginner",
    prompt: "True or False: TypeScript types are automatically enforced at runtime on incoming HTTP JSON bodies without explicit validation.",
    correctBoolean: false,
    explanation: "TypeScript types are erased at compile time; runtime validation is still required for untrusted HTTP payloads.",
    origin: "demo_sample",
  },
  {
    id: "aq-sw-4",
    type: "short_answer",
    topic: "TypeScript, React & Full-Stack APIs",
    difficulty: "Intermediate",
    prompt: "Explain why a Next.js App Router application should call external AI APIs inside a Route Handler rather than directly from a `'use client'` component.",
    expectedKeyPoints: ["api key", "secret", "browser", "server", "validation", "rate", "expose"],
    evaluationCriteria:
      "Should explain preventing API key/credential exposure to the browser, enforcing server-side input validation, and centralizing fallback/error handling.",
    explanation:
      "Client bundles ship to the user's browser; calling AI APIs from server Route Handlers keeps credentials private and allows centralized validation and fallback control.",
    origin: "demo_sample",
  },
];

export function getQuestionsForTopic(params: {
  topic: string;
  difficulty: DifficultyLevel;
  roadmap?: PersonalizedRoadmap | null;
  linkedRoadmapDay?: number;
}): StudioAssessmentQuestion[] {
  const { topic, difficulty, roadmap, linkedRoadmapDay } = params;

  const matchingBank = DEMO_ASSESSMENT_QUESTIONS.filter(
    (q) =>
      q.topic.toLowerCase() === topic.toLowerCase() ||
      topic.toLowerCase().includes(q.topic.toLowerCase().split(" ")[0])
  );

  if (matchingBank.length >= 4) {
    return matchingBank.slice(0, 4);
  }

  // Synthesize a structured 4-type assessment if the topic comes from a custom roadmap day/competency
  const day = linkedRoadmapDay
    ? roadmap?.days.find((d) => d.dayNumber === linkedRoadmapDay)
    : undefined;

  const focusTopic = day?.topic ?? topic;
  const focusComp = day?.targetedCompetency ?? topic;
  const track = roadmap?.track ?? "software";

  return [
    {
      id: `dyn-sc-${focusTopic.slice(0, 12)}`,
      type: "single_choice",
      topic: focusTopic,
      difficulty,
      prompt: `What is the strongest evidence that you have achieved Working Proficiency in "${focusComp}"?`,
      options: [
        "Adding the skill name to a resume Skills section",
        "Implementing a testable artifact and verifying expected outputs/metrics",
        "Bookmarking documentation links",
        "Watching a conceptual overview video",
      ],
      correctIndices: [1],
      explanation:
        "Working Proficiency requires practical implementation and verified output rather than passive study.",
      origin: day ? "roadmap_derived" : "demo_sample",
    },
    {
      id: `dyn-ms-${focusTopic.slice(0, 12)}`,
      type: "multiple_select",
      topic: focusTopic,
      difficulty,
      prompt: `Select ALL valid engineering checks when implementing "${focusTopic}" (${track.toUpperCase()} track):`,
      options: [
        "Verify edge cases and boundary conditions with reproducible tests or measurements",
        "Document architecture assumptions and expected deliverable outputs",
        "Skip error handling because happy-path tests passed once",
        "Validate requirements against target career expectations",
      ],
      correctIndices: [0, 1, 3],
      explanation:
        "Boundary validation, clear documentation, and requirement alignment are essential engineering practices.",
      origin: day ? "roadmap_derived" : "demo_sample",
    },
    {
      id: `dyn-tf-${focusTopic.slice(0, 12)}`,
      type: "true_false",
      topic: focusTopic,
      difficulty,
      prompt: `True or False: Passing a single multiple-choice quiz on "${focusComp}" automatically proves Strong Practical Proficiency (Level 4/4).`,
      correctBoolean: false,
      explanation:
        "A single quiz verifies conceptual knowledge; Strong Practical Proficiency requires sustained practical deliverables and project evidence.",
      origin: day ? "roadmap_derived" : "demo_sample",
    },
    {
      id: `dyn-sa-${focusTopic.slice(0, 12)}`,
      type: "short_answer",
      topic: focusTopic,
      difficulty,
      prompt: `Briefly describe how you would test and verify a deliverable for "${focusTopic}" to prove "${focusComp}" competency.`,
      expectedKeyPoints: ["test", "verify", "edge", "output", "measure", "error", "log"],
      evaluationCriteria:
        "Should state a concrete verification step (unit tests, bench waveform/measurement, error handling, and reproducible output).",
      explanation:
        "Strong answers specify concrete verification inputs, expected measurable outputs, and edge-case failure checks.",
      origin: day ? "roadmap_derived" : "demo_sample",
    },
  ];
}

export const PRACTICAL_EXERCISES: PracticalExerciseItem[] = [
  // Hardware Exercises
  {
    id: "ex-hw-gpio-uart",
    title: "GPIO Interrupt Debouncing & UART Status Reporter",
    track: "hardware",
    domainTag: "GPIO & UART Interfacing",
    problemStatement:
      "Mechanical push-buttons introduce contact bounce (5–20 ms) that triggers false interrupts. Design a firmware routine that debounces a GPIO button reliably and emits clean state transitions over UART.",
    learningObjective:
      "Apply microcontroller GPIO interrupts, hardware/software debouncing, and non-blocking UART telemetry.",
    difficulty: "Beginner",
    requiredSkills: ["C / Embedded C++", "GPIO", "UART"],
    instructions: [
      "Configure a GPIO input pin with internal pull-up and falling/rising edge interrupt.",
      "Capture a millisecond tick timestamp in the ISR and ignore edges within a 25 ms debounce window.",
      "Push confirmed press events to a queue/flag and transmit formatted status lines at 115200 baud.",
    ],
    expectedDeliverable:
      "C/C++ source code + brief test log showing zero duplicate triggers across 20 button presses.",
    evaluationCriteria: [
      "ISR stays short without blocking delays (`delay_ms`) inside interrupt context",
      "Debounce window cleanly handles switch bounce",
      "Shared variables between ISR and main loop use `volatile`",
    ],
    origin: "demo_sample",
  },
  {
    id: "ex-hw-spi-i2c",
    title: "I2C / SPI Sensor Driver with Timeout & Error Recovery",
    track: "hardware",
    domainTag: "UART, SPI & I2C Protocols",
    problemStatement:
      "Real sensor buses encounter NACKs, disconnected wires, and clock stretching. Write a sensor read sequence (e.g., IMU WHO_AM_I + accel register burst) with bounded timeouts and bus-recovery logic.",
    learningObjective:
      "Master register-level sensor interfacing and resilient hardware bus diagnostics.",
    difficulty: "Intermediate",
    requiredSkills: ["I2C", "SPI", "Lab Instrumentation"],
    instructions: [
      "Read the sensor WHO_AM_I register and verify the expected device ID before sampling.",
      "Add bounded retry + timeout handling so an unplugged sensor does not hang the firmware.",
      "Document expected SDA/SCL or MOSI/MISO/SCLK waveform checks using a logic analyzer.",
    ],
    expectedDeliverable:
      "Driver source snippet + fault-handling flowchart and verification checklist.",
    evaluationCriteria: [
      "Verifies device ID before entering sampling loop",
      "Includes bounded timeout rather than infinite `while` polling",
      "Handles bus NACK or stuck-low recovery explicitly",
    ],
    origin: "demo_sample",
  },
  {
    id: "ex-hw-pcb-digital",
    title: "4-Layer Microcontroller & Sensor Carrier Schematic/PCB Review",
    track: "hardware",
    domainTag: "Electronics & PCB Design Fundamentals",
    problemStatement:
      "Prepare a manufacturable PCB design checklist for an MCU + buck regulator + I2C sensor board ensuring clean power integrity and zero ERC/DRC defects.",
    learningObjective:
      "Apply electronics fundamentals, decoupling placement, and DFM rules in PCB design.",
    difficulty: "Intermediate",
    requiredSkills: ["KiCad", "Electronics", "PCB Layout & DFM"],
    instructions: [
      "Specify stackup (e.g., Signal / Solid GND / Power / Signal) and trace width rules.",
      "Place 0.1 µF + 4.7 µF decoupling capacitors adjacent to every MCU VDD/VSS pair.",
      "Verify I2C pull-up resistor calculation (e.g., 2.2 kΩ–4.7 kΩ at 3.3V) and Gerber/BOM readiness.",
    ],
    expectedDeliverable:
      "Written PCB layout & DFM review memo covering stackup, decoupling, pull-ups, and ERC/DRC checks.",
    evaluationCriteria: [
      "Dedicated continuous ground reference plane documented",
      "Decoupling and switching loop area minimization addressed",
      "I2C pull-ups and manufacturing Gerber/BOM outputs verified",
    ],
    origin: "demo_sample",
  },
  {
    id: "ex-hw-vlsi-debug",
    title: "Synchronous FIFO RTL & Self-Checking Testbench Debug",
    track: "hardware",
    domainTag: "Digital Logic & Debugging",
    problemStatement:
      "A 16-deep synchronous FIFO drops data when simultaneous read and write occur while full/empty flags update. Design clean full/empty flag logic and a self-checking testbench.",
    learningObjective:
      "Practice synchronous digital logic design and corner-case RTL verification.",
    difficulty: "Advanced",
    requiredSkills: ["Verilog", "Digital Electronics"],
    instructions: [
      "Define write pointer, read pointer, and occupancy counter (or extra MSB bit) in Verilog.",
      "Handle simultaneous read+write when neither full nor empty without corrupting count.",
      "Write stimulus testing reset, fill-to-full, drain-to-empty, and simultaneous R/W corners.",
    ],
    expectedDeliverable:
      "Verilog module + testbench assertion strategy covering all boundary conditions.",
    evaluationCriteria: [
      "No latches or blocking/non-blocking race conditions in clocked logic",
      "Simultaneous read/write corner case handled accurately",
      "Testbench explicitly checks full, empty, and data integrity",
    ],
    origin: "demo_sample",
  },

  // Software Exercises
  {
    id: "ex-sw-dsa-algo",
    title: "Thread-Safe / Bounded Rate-Limiter & LRU Cache Design",
    track: "software",
    domainTag: "Programming, Data Structures & Algorithms",
    problemStatement:
      "Build an O(1) Least-Recently-Used (LRU) cache and sliding-window rate limiter utility to protect backend API endpoints from burst traffic.",
    learningObjective:
      "Combine hash maps and doubly linked lists/queues for predictable O(1) performance.",
    difficulty: "Intermediate",
    requiredSkills: ["TypeScript", "Python", "Data Structures & Algorithms"],
    instructions: [
      "Implement `get(key)` and `put(key, value)` in O(1) time with bounded capacity eviction.",
      "Handle edge cases: capacity = 0/1, updating existing keys, and stale eviction order.",
      "Write at least 5 unit test cases covering capacity overflow and access promotion.",
    ],
    expectedDeliverable:
      "Source implementation + unit test cases and Big-O time/space explanation.",
    evaluationCriteria: [
      "Achieves O(1) average lookup and eviction",
      "Handles edge cases (capacity 1, key update) cleanly",
      "Includes reproducible automated test assertions",
    ],
    origin: "demo_sample",
  },
  {
    id: "ex-sw-sql-api",
    title: "Normalized Student Progress SQL Schema & Validated REST API",
    track: "software",
    domainTag: "Databases & API Development",
    problemStatement:
      "Design a PostgreSQL schema and REST API contract tracking student roadmap completions, assessment attempts, and skill evidence without exposing internal errors.",
    learningObjective:
      "Design normalized relational models, analytical queries, and validated API routes.",
    difficulty: "Intermediate",
    requiredSkills: ["SQL", "Next.js", "TypeScript"],
    instructions: [
      "Define `students`, `roadmap_days`, and `assessment_attempts` tables with foreign keys and indexes.",
      "Write a parameterized SQL query computing stage-wise completion % and average quiz score.",
      "Specify POST/GET payload schemas with explicit 400/404 validation responses.",
    ],
    expectedDeliverable:
      "SQL DDL + analytical query and validated API endpoint specification.",
    evaluationCriteria: [
      "Uses foreign keys, constraints, and parameterized queries (zero SQL injection)",
      "Proper HTTP status codes and schema validation documented",
      "Aggregation query avoids N+1 patterns",
    ],
    origin: "demo_sample",
  },
  {
    id: "ex-sw-testing-cicd",
    title: "Automated Integration Test Suite & CI/CD Pipeline Setup",
    track: "software",
    domainTag: "Software Testing & Development Projects",
    problemStatement:
      "Create an automated verification pipeline that catches TypeScript errors, lint issues, and API regression bugs before deployment.",
    learningObjective:
      "Implement automated software testing and CI/CD quality gates.",
    difficulty: "Beginner",
    requiredSkills: ["Git & GitHub", "CI/CD Pipelines", "Docker"],
    instructions: [
      "Define unit and API integration tests covering valid payloads, 400/415 rejections, and fallback paths.",
      "Author a GitHub Actions YAML workflow running install, lint, typecheck, test, and production build.",
      "Ensure zero secrets are hardcoded in workflow or source files.",
    ],
    expectedDeliverable:
      "GitHub Actions workflow YAML + test matrix description.",
    evaluationCriteria: [
      "Runs lint, typecheck, automated tests, and build in sequence",
      "Covers negative/error test cases, not just happy paths",
      "Uses environment secrets safely without leaking credentials",
    ],
    origin: "demo_sample",
  },
];

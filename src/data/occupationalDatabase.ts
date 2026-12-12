import type { OccupationalProfile } from "@/types";

/**
 * Expandable Occupational Intelligence Database for Krypton AI.
 * Incorporates conceptual role structures aligned with National Career Service (India),
 * NCO-2015, ESCO, O*NET, and ISCO-08 occupational frameworks without asserting unverified codes.
 */
export const OCCUPATIONAL_PROFILES: OccupationalProfile[] = [
  // ===================== HARDWARE CAREERS (10) =====================
  {
    id: "embedded-systems-engineer",
    title: "Embedded Systems Engineer",
    alternativeTitles: [
      "Embedded Software Engineer",
      "Microcontroller Systems Engineer",
      "Embedded Application Engineer",
    ],
    track: "hardware",
    category: "Embedded & Firmware",
    description:
      "Designs, develops, and integrates real-time firmware and hardware interfaces for microcontroller- and microprocessor-based products.",
    responsibilities: [
      "Write deterministic C/C++ firmware for ARM Cortex-M, RISC-V, or AVR microcontrollers.",
      "Configure peripherals including SPI, I2C, UART, CAN, PWM, and DMA.",
      "Integrate RTOS task scheduling, synchronization primitives, and power-saving modes.",
      "Collaborate with hardware teams on board bring-up, logic analyzer debugging, and bench validation.",
    ],
    essentialCompetencies: [
      {
        skill: "C / Embedded C++",
        aliases: ["C", "C++", "Embedded C", "Embedded C++"],
        requiredLevel: 4,
        category: "Programming Languages",
        practicalDemoIdea:
          "Build a ring-buffer UART/DMA driver in bare-metal C/C++ with unit tests and latency benchmarks.",
      },
      {
        skill: "ARM Cortex-M & STM32",
        aliases: ["STM32", "ARM Cortex-M", "ESP32", "Arduino", "Microcontrollers"],
        requiredLevel: 3,
        category: "Embedded Systems",
        practicalDemoIdea:
          "Implement interrupt-driven sensor polling and low-power sleep wakeups on an STM32 or ESP32 board.",
      },
      {
        skill: "FreeRTOS",
        aliases: ["RTOS", "Zephyr", "FreeRTOS"],
        requiredLevel: 3,
        category: "Embedded Systems",
        practicalDemoIdea:
          "Create a multi-task telemetry node using queues, mutexes, and software timers in FreeRTOS.",
      },
      {
        skill: "SPI / I2C / UART Protocols",
        aliases: ["SPI", "I2C", "UART", "CAN Bus"],
        requiredLevel: 3,
        category: "Communication Protocols",
        practicalDemoIdea:
          "Capture and decode I2C/SPI sensor transactions using a logic analyzer and document timing diagrams.",
      },
      {
        skill: "Lab Instrumentation & Debugging",
        aliases: ["Lab Instrumentation", "Oscilloscope", "Logic Analyzer", "JTAG", "SWD"],
        requiredLevel: 2,
        category: "Electronics and Hardware",
        practicalDemoIdea:
          "Trace a hardware fault using SWD breakpoints and oscilloscope waveform captures.",
      },
    ],
    optionalCompetencies: [
      "Embedded Linux / Yocto",
      "Python Bench Automation",
      "KiCad Schematic Reading",
      "Git & CI for Firmware",
    ],
    requiredTools: [
      "STM32CubeIDE / ESP-IDF",
      "GCC ARM Toolchain",
      "JTAG / ST-Link Debugger",
      "Logic Analyzer & Oscilloscope",
      "Git",
    ],
    educationalExpectations:
      "Pursuing or completed B.Tech / B.E. in Electronics, ECE, Electrical, Instrumentation, or Computer Engineering.",
    entryLevelExpectations:
      "Strong command of C pointers/memory, at least 1–2 working microcontroller projects, and ability to read component datasheets.",
    relevantPracticalProjects: [
      "FreeRTOS multi-sensor IMU data logger with DMA and SD card storage",
      "CAN-bus motor controller node with fault telemetry",
      "Low-power BLE environmental monitor on STM32 or nRF52",
    ],
    referenceFrameworks: ["O*NET", "ESCO", "NCO-2015", "National Career Service", "ISCO-08"],
    taxonomyReferenceNote:
      "Role profile aligned conceptually with Electronics & Embedded Engineering tracks in O*NET, ESCO, and NCO-2015; official registry codes are not asserted without direct lookup.",
  },
  {
    id: "embedded-hardware-engineer",
    title: "Embedded Hardware Engineer",
    alternativeTitles: [
      "Board Bring-Up Hardware Engineer",
      "Hardware Systems Engineer",
      "Digital Hardware Engineer",
    ],
    track: "hardware",
    category: "Embedded & Firmware",
    description:
      "Architects microcontroller-based electronic boards, power delivery, sensor interfaces, and brings up prototype hardware alongside firmware teams.",
    responsibilities: [
      "Select MCUs, PMICs, sensors, and memory components from manufacturer datasheets.",
      "Design schematics and collaborate on multi-layer PCB layouts with clean power and clock routing.",
      "Perform initial board bring-up, power rail sequencing checks, and thermal testing.",
      "Write minimal bring-up test firmware or Python scripts to verify peripheral operation.",
    ],
    essentialCompetencies: [
      {
        skill: "Electronics & Circuit Design",
        aliases: ["Analog Circuit Design", "Digital Electronics", "Power Electronics"],
        requiredLevel: 3,
        category: "Electronics and Hardware",
        practicalDemoIdea:
          "Design and simulate a buck regulator + ESD-protected sensor front-end in LTspice.",
      },
      {
        skill: "KiCad / Schematic Capture",
        aliases: ["KiCad", "Altium Designer", "OrCAD / Allegro", "PCB Layout & DFM"],
        requiredLevel: 3,
        category: "PCB Design",
        practicalDemoIdea:
          "Complete a 4-layer MCU carrier schematic and PCB layout with ERC/DRC passing and BOM output.",
      },
      {
        skill: "SPI / I2C / UART Interfaces",
        aliases: ["SPI", "I2C", "UART"],
        requiredLevel: 3,
        category: "Communication Protocols",
        practicalDemoIdea:
          "Verify pull-up sizing, rise times, and signal integrity on an I2C bus using an oscilloscope.",
      },
      {
        skill: "C / Embedded C++",
        aliases: ["C", "C++", "Firmware Development", "STM32", "ESP32"],
        requiredLevel: 2,
        category: "Programming Languages",
        practicalDemoIdea:
          "Write a board bring-up diagnostic program toggling GPIOs and checking I2C device IDs.",
      },
      {
        skill: "Lab Instrumentation",
        aliases: ["Lab Instrumentation", "Oscilloscope", "Multimeter"],
        requiredLevel: 3,
        category: "Electronics and Hardware",
        practicalDemoIdea:
          "Document ripple, load transient response, and current draw across active/sleep modes.",
      },
    ],
    optionalCompetencies: [
      "Altium Designer",
      "EMI/EMC Pre-Compliance",
      "Thermal Profiling",
    ],
    requiredTools: ["KiCad / Altium", "LTspice", "Oscilloscope", "Bench Power Supply", "Multimeter"],
    educationalExpectations:
      "B.Tech / B.E. in Electronics & Communication, Electrical Engineering, or Mechatronics.",
    entryLevelExpectations:
      "Hands-on schematic/PCB project experience, datasheet literacy, and safe bench testing habits.",
    relevantPracticalProjects: [
      "Custom STM32 development board with USB-C PD and buck converter",
      "Battery-powered sensor carrier board with solar MPPT charger",
    ],
    referenceFrameworks: ["O*NET", "ESCO", "NCO-2015", "ISCO-08"],
    taxonomyReferenceNote:
      "Role profile aligned conceptually with Electrical & Electronic Engineering tracks in O*NET, ESCO, and NCO-2015; official registry codes are not asserted.",
  },
  {
    id: "vlsi-design-engineer",
    title: "VLSI Design Engineer",
    alternativeTitles: [
      "RTL Design Engineer",
      "Digital IC Design Engineer",
      "ASIC / FPGA RTL Designer",
    ],
    track: "hardware",
    category: "VLSI & Semiconductor",
    description:
      "Creates synthesizable digital architectures in Verilog/SystemVerilog, optimizes timing, area, and power, and targets FPGA or ASIC flows.",
    responsibilities: [
      "Design synchronous finite state machines, FIFOs, pipelines, and bus interfaces in Verilog/SystemVerilog.",
      "Run RTL synthesis, static timing analysis (STA), and resolve setup/hold timing violations.",
      "Perform clock-domain crossing (CDC) checks and lint rule verification.",
      "Prototype and validate digital blocks on FPGA development boards.",
    ],
    essentialCompetencies: [
      {
        skill: "Verilog / SystemVerilog",
        aliases: ["Verilog", "SystemVerilog", "VHDL"],
        requiredLevel: 4,
        category: "VLSI and Semiconductor",
        practicalDemoIdea:
          "Design a pipelined RISC-V subset core or AXI-Stream accelerator in Verilog and synthesize it.",
      },
      {
        skill: "Digital Electronics & Architecture",
        aliases: ["Digital Electronics", "ASIC & RTL Design"],
        requiredLevel: 4,
        category: "Electronics and Hardware",
        practicalDemoIdea:
          "Build parameterized synchronous/asynchronous FIFOs and document metastability handling.",
      },
      {
        skill: "FPGA Design & Synthesis",
        aliases: ["FPGA Design", "Vivado", "Quartus"],
        requiredLevel: 3,
        category: "VLSI and Semiconductor",
        practicalDemoIdea:
          "Implement and verify a UART/SPI controller or DSP filter on an FPGA using Vivado.",
      },
      {
        skill: "Linux / Shell Scripting",
        aliases: ["Linux / Bash", "Python"],
        requiredLevel: 2,
        category: "Tools and Technologies",
        practicalDemoIdea:
          "Automate RTL simulation runs and timing report parsing with Python or Bash scripts.",
      },
    ],
    optionalCompetencies: [
      "Static Timing Analysis (STA)",
      "AXI4 / APB Bus Protocols",
      "Cadence / Synopsys Toolchains",
      "C++ Hardware Modeling",
    ],
    requiredTools: ["Vivado / Quartus", "Icarus Verilog / Verilator", "GTKWave", "Linux"],
    educationalExpectations:
      "B.Tech / M.Tech in ECE, EEE, or VLSI & Microelectronics with strong digital logic coursework.",
    entryLevelExpectations:
      "Solid grasp of timing constraints, FSM design, pipelining, and verified RTL simulation projects.",
    relevantPracticalProjects: [
      "5-stage pipelined RISC-V RV32I processor in Verilog with hazard detection",
      "AXI4-Lite peripheral IP core synthesized on Xilinx Artix-7",
    ],
    referenceFrameworks: ["O*NET", "ESCO", "NCO-2015", "National Career Service"],
    taxonomyReferenceNote:
      "Role profile aligned conceptually with Semiconductor & Electronics Engineering frameworks in O*NET, ESCO, and NCS.",
  },
  {
    id: "vlsi-verification-engineer",
    title: "VLSI Verification Engineer",
    alternativeTitles: [
      "ASIC Design Verification Engineer",
      "DV Engineer",
      "RTL Verification Intern",
    ],
    track: "hardware",
    category: "VLSI & Semiconductor",
    description:
      "Builds self-checking testbenches, constrained-random stimulus, and functional coverage models to prove silicon designs behave reliably before tape-out.",
    responsibilities: [
      "Develop SystemVerilog testbenches, scoreboards, monitors, and assertions (SVA).",
      "Write verification plans and achieve 100% functional and code coverage closure.",
      "Debug RTL/protocol corner-case failures in waveform viewers.",
      "Automate regression suites across Linux compute environments.",
    ],
    essentialCompetencies: [
      {
        skill: "SystemVerilog & Assertions",
        aliases: ["SystemVerilog", "Verilog", "UVM"],
        requiredLevel: 4,
        category: "VLSI and Semiconductor",
        practicalDemoIdea:
          "Write a layered SystemVerilog testbench with scoreboard and functional coverage for an APB/UART IP.",
      },
      {
        skill: "Digital Electronics & Protocols",
        aliases: ["Digital Electronics", "SPI", "I2C", "UART", "ASIC & RTL Design"],
        requiredLevel: 3,
        category: "Electronics and Hardware",
        practicalDemoIdea:
          "Model protocol timing checks using SystemVerilog Assertions (SVA) and trigger intentional fault injection.",
      },
      {
        skill: "Python / Scripting Automation",
        aliases: ["Python", "Linux / Bash"],
        requiredLevel: 3,
        category: "Programming Languages",
        practicalDemoIdea:
          "Create a regression runner script that parses simulation logs and summarizes pass/fail coverage.",
      },
      {
        skill: "Object-Oriented Programming (C++ / SV)",
        aliases: ["C++", "Data Structures & Algorithms"],
        requiredLevel: 3,
        category: "Programming Languages",
        practicalDemoIdea:
          "Implement transaction classes, randomization constraints, and golden reference models.",
      },
    ],
    optionalCompetencies: ["UVM Methodology", "Formal Verification", "Git"],
    requiredTools: ["SystemVerilog Simulator", "GTKWave / Verdi", "Python", "Linux / Bash"],
    educationalExpectations:
      "B.Tech / M.Tech in ECE, EEE, or CS with exposure to digital logic and OOP.",
    entryLevelExpectations:
      "Ability to write clean self-checking testbenches, read waveforms, and reason about corner cases.",
    relevantPracticalProjects: [
      "Constrained-random SystemVerilog verification environment for a Dual-Port RAM / FIFO",
      "Protocol checker and coverage monitor for SPI Master-Slave RTL",
    ],
    referenceFrameworks: ["O*NET", "ESCO", "NCO-2015"],
    taxonomyReferenceNote:
      "Role profile aligned conceptually with Semiconductor Verification & Testing tracks in O*NET and ESCO.",
  },
  {
    id: "electronics-design-engineer",
    title: "Electronics Design Engineer",
    alternativeTitles: [
      "Analog & Digital Circuit Designer",
      "Hardware Design Engineer",
      "Power Electronics Engineer",
    ],
    track: "hardware",
    category: "Electronics & PCB",
    description:
      "Designs, simulates, and validates analog, mixed-signal, and power electronic circuits for industrial, consumer, and automotive systems.",
    responsibilities: [
      "Design op-amp signal conditioning, active filters, ADC front-ends, and DC-DC power stages.",
      "Perform SPICE simulations (AC, transient, Monte Carlo, thermal) prior to prototyping.",
      "Select passive/active components considering tolerance, derating, and availability.",
      "Validate prototypes in the lab against noise, efficiency, and safety targets.",
    ],
    essentialCompetencies: [
      {
        skill: "Analog & Power Electronics",
        aliases: ["Analog Circuit Design", "Power Electronics", "Digital Electronics"],
        requiredLevel: 4,
        category: "Electronics and Hardware",
        practicalDemoIdea:
          "Design and bench-test an instrumentation amplifier or synchronous buck converter.",
      },
      {
        skill: "LTspice / Circuit Simulation",
        aliases: ["LTspice", "PSpice", "SPICE"],
        requiredLevel: 3,
        category: "Electronics and Hardware",
        practicalDemoIdea:
          "Simulate Bode stability, phase margin, and load transients for a regulated power stage.",
      },
      {
        skill: "Lab Instrumentation",
        aliases: ["Lab Instrumentation", "Oscilloscope", "Multimeter"],
        requiredLevel: 3,
        category: "Electronics and Hardware",
        practicalDemoIdea:
          "Measure frequency response and THD/noise floor of an analog filter on the bench.",
      },
      {
        skill: "Schematic & PCB Basics",
        aliases: ["KiCad", "Altium Designer", "PCB Layout & DFM"],
        requiredLevel: 2,
        category: "PCB Design",
        practicalDemoIdea:
          "Convert a simulated analog front-end into a clean 2-layer KiCad schematic and prototype board.",
      },
    ],
    optionalCompetencies: ["MATLAB / Simulink", "EMI/EMC Filtering", "Thermal Analysis"],
    requiredTools: ["LTspice", "KiCad / Altium", "Oscilloscope", "Function Generator", "MATLAB"],
    educationalExpectations:
      "B.Tech / B.E. in Electronics, Electrical, or Instrumentation Engineering.",
    entryLevelExpectations:
      "Strong circuit fundamentals (KVL/KCL, op-amps, MOSFETs, feedback stability) backed by simulation/lab builds.",
    relevantPracticalProjects: [
      "Low-noise ECG / sensor analog front-end with active notch filter",
      "24V-to-5V buck converter design with thermal & efficiency testing",
    ],
    referenceFrameworks: ["O*NET", "ESCO", "NCO-2015", "ISCO-08"],
    taxonomyReferenceNote:
      "Role profile aligned conceptually with Electronics Engineers in O*NET, ESCO, NCO-2015, and ISCO-08.",
  },
  {
    id: "pcb-design-engineer",
    title: "PCB Design Engineer",
    alternativeTitles: [
      "ECAD Layout Engineer",
      "Printed Circuit Board Designer",
      "Hardware Layout Engineer",
    ],
    track: "hardware",
    category: "Electronics & PCB",
    description:
      "Translates schematics into manufacturable, signal-integrity-compliant multi-layer printed circuit boards ready for fabrication and assembly.",
    responsibilities: [
      "Build verified schematic symbols, PCB footprints, and 3D STEP models per IPC standards.",
      "Execute component placement and multi-layer routing (controlled impedance, diff pairs, return paths).",
      "Run DRC/ERC checks, generate Gerber/ODB++/pick-and-place outputs, and coordinate with PCB fabs.",
      "Mitigate crosstalk, ground bounce, and thermal hotspots.",
    ],
    essentialCompetencies: [
      {
        skill: "KiCad / Altium Designer",
        aliases: ["KiCad", "Altium Designer", "OrCAD / Allegro"],
        requiredLevel: 4,
        category: "PCB Design",
        practicalDemoIdea:
          "Route a 4-layer mixed-signal PCB with dedicated ground plane, USB differential pairs, and fabrication outputs.",
      },
      {
        skill: "PCB Layout & DFM / Signal Integrity",
        aliases: ["PCB Layout & DFM", "Signal Integrity", "Gerber"],
        requiredLevel: 3,
        category: "PCB Design",
        practicalDemoIdea:
          "Document stackup impedance calculations and DFM checklist for a 4-layer board.",
      },
      {
        skill: "Electronics Fundamentals",
        aliases: ["Analog Circuit Design", "Digital Electronics", "Power Electronics"],
        requiredLevel: 3,
        category: "Electronics and Hardware",
        practicalDemoIdea:
          "Optimize decoupling capacitor placement and switching-loop area around a buck regulator IC.",
      },
      {
        skill: "Lab Bring-Up & Inspection",
        aliases: ["Lab Instrumentation", "Multimeter", "Oscilloscope"],
        requiredLevel: 2,
        category: "Electronics and Hardware",
        practicalDemoIdea:
          "Inspect an assembled prototype board for shorts, continuity, and power rail integrity.",
      },
    ],
    optionalCompetencies: ["HyperLynx / SI Simulation", "IPC-2221 / IPC-7351", "Mechanical CAD (STEP)"],
    requiredTools: ["KiCad", "Altium Designer", "OrCAD / Allegro", "Gerber Viewer"],
    educationalExpectations:
      "B.Tech / Diploma / B.E. in Electronics, Electrical, or Hardware Engineering.",
    entryLevelExpectations:
      "Portfolio of 2+ routed multi-layer boards with clean schematics, footprints, and fab-ready Gerbers.",
    relevantPracticalProjects: [
      "4-layer STM32 + CAN + USB-C controller PCB fabricated and brought up",
      "High-speed differential-pair breakout board with impedance-controlled stackup",
    ],
    referenceFrameworks: ["O*NET", "ESCO", "NCO-2015"],
    taxonomyReferenceNote:
      "Role profile aligned conceptually with Electrical & Electronic Drafters/Engineering Technicians in O*NET and NCO-2015.",
  },
  {
    id: "iot-engineer",
    title: "IoT Engineer",
    alternativeTitles: [
      "IoT Systems Engineer",
      "Connected Devices Engineer",
      "Edge-to-Cloud Engineer",
    ],
    track: "hardware",
    category: "IoT & Validation",
    description:
      "Connects physical sensors and edge microcontrollers to cloud telemetry pipelines using wireless protocols, secure provisioning, and monitoring dashboards.",
    responsibilities: [
      "Develop edge firmware on ESP32/STM32/Raspberry Pi for sensor sampling and local buffering.",
      "Implement MQTT, BLE, LoRaWAN, or HTTP/WebSocket communication with TLS security.",
      "Build cloud ingestion APIs, time-series storage, and real-time device health dashboards.",
      "Optimize battery consumption and OTA firmware updates for deployed fleets.",
    ],
    essentialCompetencies: [
      {
        skill: "ESP32 / Edge Microcontrollers",
        aliases: ["ESP32", "STM32", "Raspberry Pi", "Arduino", "FreeRTOS"],
        requiredLevel: 3,
        category: "Embedded Systems",
        practicalDemoIdea:
          "Build an ESP32 telemetry node with deep-sleep duty cycling and watchdog recovery.",
      },
      {
        skill: "MQTT / BLE / Wireless Protocols",
        aliases: ["MQTT", "BLE / Bluetooth", "TCP/IP & HTTP", "I2C", "SPI", "UART"],
        requiredLevel: 3,
        category: "Communication Protocols",
        practicalDemoIdea:
          "Stream structured JSON/CBOR sensor telemetry over TLS MQTT with reconnect buffering.",
      },
      {
        skill: "C / C++ & Python",
        aliases: ["C", "C++", "Python", "TypeScript", "Node.js"],
        requiredLevel: 3,
        category: "Programming Languages",
        practicalDemoIdea:
          "Pair C++ edge firmware with a Python or TypeScript ingestion service.",
      },
      {
        skill: "Cloud & Web Telemetry",
        aliases: ["Docker", "AWS", "Next.js", "SQL", "Vercel & Supabase"],
        requiredLevel: 2,
        category: "Cloud and DevOps",
        practicalDemoIdea:
          "Deploy a containerized MQTT broker + dashboard visualizing live device metrics.",
      },
    ],
    optionalCompetencies: ["LoRaWAN", "OTA Firmware Updates", "Edge AI (TinyML)"],
    requiredTools: ["ESP-IDF / Arduino", "Mosquitto MQTT", "Docker", "PostgreSQL / InfluxDB"],
    educationalExpectations:
      "B.Tech / B.E. in ECE, CSE, IoT, or Information Technology.",
    entryLevelExpectations:
      "End-to-end edge-to-cloud project demonstrating reliable hardware sensing and backend telemetry.",
    relevantPracticalProjects: [
      "Smart cold-chain monitor using ESP32, BME280, MQTT, and web alert dashboard",
      "BLE wearable gateway forwarding packet streams to a cloud REST API",
    ],
    referenceFrameworks: ["ESCO", "O*NET", "National Career Service"],
    taxonomyReferenceNote:
      "Role profile aligned conceptually with IoT & Embedded Systems tracks across ESCO, O*NET, and NCS.",
  },
  {
    id: "hardware-testing-validation-engineer",
    title: "Hardware Testing and Validation Engineer",
    alternativeTitles: [
      "Hardware QA & Validation Engineer",
      "Post-Silicon Validation Engineer",
      "Test Automation Engineer (Hardware)",
    ],
    track: "hardware",
    category: "IoT & Validation",
    description:
      "Designs automated bench test harnesses, executes stress/compliance validation, and isolates root causes across silicon, PCBs, and embedded devices.",
    responsibilities: [
      "Build Python/LabVIEW test automation controlling oscilloscopes, power supplies, and DMMs.",
      "Develop test plans covering functional, thermal, voltage margin, and endurance testing.",
      "Capture failure waveforms, reproduce intermittent bugs, and file detailed root-cause reports.",
      "Maintain hardware-in-the-loop (HIL) regression benches for firmware/hardware releases.",
    ],
    essentialCompetencies: [
      {
        skill: "Lab Instrumentation & Diagnostics",
        aliases: ["Lab Instrumentation", "Oscilloscope", "Logic Analyzer", "JTAG", "SWD"],
        requiredLevel: 4,
        category: "Electronics and Hardware",
        practicalDemoIdea:
          "Design a repeatable test procedure measuring rise time, power-rail ripple, and pass/fail limits.",
      },
      {
        skill: "Python Test Automation",
        aliases: ["Python", "Linux / Bash"],
        requiredLevel: 3,
        category: "Programming Languages",
        practicalDemoIdea:
          "Write a Python PyVISA/serial automation script logging 100 test cycles to CSV with pass/fail assertions.",
      },
      {
        skill: "Digital & Analog Electronics",
        aliases: ["Analog Circuit Design", "Digital Electronics", "Power Electronics"],
        requiredLevel: 3,
        category: "Electronics and Hardware",
        practicalDemoIdea:
          "Analyze voltage droop and thermal behavior across load steps on a test board.",
      },
      {
        skill: "Communication Protocols",
        aliases: ["UART", "SPI", "I2C", "CAN Bus"],
        requiredLevel: 3,
        category: "Communication Protocols",
        practicalDemoIdea:
          "Inject bus errors or timeouts over UART/CAN and verify recovery logic automatically.",
      },
    ],
    optionalCompetencies: ["Git & CI/CD for HIL", "C Firmware Test Stubs", "Statistical Yield Analysis"],
    requiredTools: ["Python (PyVISA / PySerial)", "Oscilloscope", "Logic Analyzer", "Bench PSU"],
    educationalExpectations:
      "B.Tech / B.E. in Electronics, Electrical, or Instrumentation Engineering.",
    entryLevelExpectations:
      "Methodical debugging mindset, familiarity with lab gear, and Python scripting for test automation.",
    relevantPracticalProjects: [
      "Automated serial + power-profiler bench test suite in Python",
      "Hardware-in-the-loop regression fixture validating microcontroller GPIO/ADC accuracy",
    ],
    referenceFrameworks: ["O*NET", "ESCO", "NCO-2015", "ISCO-08"],
    taxonomyReferenceNote:
      "Role profile aligned conceptually with Electronics Engineering Technologists & Validation roles in O*NET and NCO-2015.",
  },
  {
    id: "semiconductor-engineer",
    title: "Semiconductor Engineer",
    alternativeTitles: [
      "Device & Process Engineer",
      "Silicon Characterization Engineer",
      "CMOS Technology Engineer",
    ],
    track: "hardware",
    category: "VLSI & Semiconductor",
    description:
      "Works across semiconductor device physics, CMOS characterization, process integration, yield analysis, and wafer/package reliability.",
    responsibilities: [
      "Analyze I-V / C-V electrical characteristics, threshold voltage drift, and leakage across corners.",
      "Collaborate with design and fab teams on PDK validation, DRC/LVS, and yield improvement.",
      "Perform statistical data analysis on wafer test and reliability datasets.",
      "Simulate device structures and parasitic effects using TCAD or SPICE models.",
    ],
    essentialCompetencies: [
      {
        skill: "Semiconductor & CMOS Fundamentals",
        aliases: ["ASIC & RTL Design", "Digital Electronics", "Analog Circuit Design", "Verilog"],
        requiredLevel: 4,
        category: "VLSI and Semiconductor",
        practicalDemoIdea:
          "Characterize MOSFET switching delay, subthreshold slope, and PVT corner behavior in SPICE.",
      },
      {
        skill: "Circuit Simulation (SPICE)",
        aliases: ["LTspice", "MATLAB"],
        requiredLevel: 3,
        category: "Electronics and Hardware",
        practicalDemoIdea:
          "Run corner and Monte Carlo simulations for a CMOS inverter/ring oscillator and plot delay spread.",
      },
      {
        skill: "Python / MATLAB Data Analysis",
        aliases: ["Python", "MATLAB", "Pandas & NumPy"],
        requiredLevel: 3,
        category: "Programming Languages",
        practicalDemoIdea:
          "Process synthetic wafer-map or IV curve CSV datasets in Python to flag outlier dies.",
      },
      {
        skill: "Lab Characterization",
        aliases: ["Lab Instrumentation", "Oscilloscope"],
        requiredLevel: 2,
        category: "Electronics and Hardware",
        practicalDemoIdea:
          "Document clean measurement calibration and error-bar methodology for bench experiments.",
      },
    ],
    optionalCompetencies: ["Cadence Virtuoso", "TCAD", "Statistical Process Control"],
    requiredTools: ["SPICE / Cadence", "MATLAB / Python", "Linux", "Parameter Analyzer"],
    educationalExpectations:
      "B.Tech / M.Tech in Electronics, Microelectronics, Solid-State Physics, or Materials Engineering.",
    entryLevelExpectations:
      "Strong solid-state device physics knowledge, SPICE simulation proficiency, and quantitative data analysis.",
    relevantPracticalProjects: [
      "PVT-corner characterization of a 45nm/180nm CMOS ring oscillator in SPICE",
      "Python wafer yield anomaly detector and electrical parameter plotter",
    ],
    referenceFrameworks: ["O*NET", "ESCO", "National Career Service"],
    taxonomyReferenceNote:
      "Role profile aligned conceptually with Semiconductor & Microelectronics engineering tracks in O*NET, ESCO, and NCS.",
  },
  {
    id: "firmware-engineer",
    title: "Firmware Engineer",
    alternativeTitles: [
      "Low-Level Systems Programmer",
      "Device Driver & Bootloader Engineer",
      "Embedded Firmware Developer",
    ],
    track: "hardware",
    category: "Embedded & Firmware",
    description:
      "Specializes in low-level software running directly on silicon: bootloaders, HAL drivers, memory-mapped I/O, power management, and OTA updates.",
    responsibilities: [
      "Implement hardware abstraction layers (HAL), interrupt handlers, and DMA drivers in C/C++.",
      "Design robust bootloaders, flash partitioning, CRC verification, and fail-safe OTA updates.",
      "Profile stack/heap memory usage, ISR latency, and race conditions.",
      "Maintain automated firmware builds, static analysis, and unit tests in CI.",
    ],
    essentialCompetencies: [
      {
        skill: "C / Embedded C++",
        aliases: ["C", "C++", "Firmware Development", "Rust"],
        requiredLevel: 4,
        category: "Programming Languages",
        practicalDemoIdea:
          "Implement a zero-allocation circular buffer, CRC32 check, and register-level peripheral driver in C.",
      },
      {
        skill: "Microcontrollers & RTOS",
        aliases: ["STM32", "ESP32", "FreeRTOS", "Embedded Linux"],
        requiredLevel: 4,
        category: "Embedded Systems",
        practicalDemoIdea:
          "Build a dual-bank bootloader or FreeRTOS task architecture with watchdog supervision.",
      },
      {
        skill: "Hardware Bus Protocols",
        aliases: ["SPI", "I2C", "UART", "CAN Bus", "BLE / Bluetooth"],
        requiredLevel: 3,
        category: "Communication Protocols",
        practicalDemoIdea:
          "Write a non-blocking SPI/I2C driver using DMA callbacks and timeout error handling.",
      },
      {
        skill: "Git, Debugging & CI",
        aliases: ["Git & GitHub", "Linux / Bash", "Lab Instrumentation", "CI/CD Pipelines"],
        requiredLevel: 3,
        category: "Tools and Technologies",
        practicalDemoIdea:
          "Set up GitHub Actions to cross-compile firmware and run host-based CppUTest/Unity tests.",
      },
    ],
    optionalCompetencies: ["ARM Assembly", "Zephyr RTOS", "Secure Boot & Cryptography"],
    requiredTools: ["ARM GCC / CMake", "GDB / OpenOCD", "Logic Analyzer", "GitHub Actions"],
    educationalExpectations:
      "B.Tech / B.E. in ECE, CSE, or Electrical Engineering with strong OS & computer architecture knowledge.",
    entryLevelExpectations:
      "Deep comfort with bitwise operations, volatile/memory barriers, interrupts, and real hardware debugging.",
    relevantPracticalProjects: [
      "Custom UART bootloader with XMODEM/CRC flash verification on STM32",
      "DMA-backed sensor hub firmware with host unit-test suite",
    ],
    referenceFrameworks: ["O*NET", "ESCO", "NCO-2015", "ISCO-08"],
    taxonomyReferenceNote:
      "Role profile aligned conceptually with Software & Firmware Developers in O*NET, ESCO, and ISCO-08.",
  },

  // ===================== SOFTWARE CAREERS (8) =====================
  {
    id: "software-developer",
    title: "Software Developer",
    alternativeTitles: [
      "Software Engineer (SDE-1)",
      "Backend Software Engineer",
      "Application Developer",
    ],
    track: "software",
    category: "Software & Web",
    description:
      "Designs, implements, tests, and maintains reliable software systems, backend APIs, and modular business logic using clean engineering practices.",
    responsibilities: [
      "Write maintainable, well-tested code in Python, TypeScript, Java, C++, or Go.",
      "Design REST/gRPC APIs, relational data models, and efficient algorithms.",
      "Write unit and integration tests and participate in peer code reviews.",
      "Debug production defects, optimize query/algorithmic bottlenecks, and document architecture.",
    ],
    essentialCompetencies: [
      {
        skill: "Core Programming Language",
        aliases: ["Python", "TypeScript", "JavaScript", "Java", "C++", "Go"],
        requiredLevel: 4,
        category: "Programming Languages",
        practicalDemoIdea:
          "Build a clean, modular CLI or backend service with error handling, logging, and automated tests.",
      },
      {
        skill: "Data Structures & Algorithms",
        aliases: ["Data Structures & Algorithms"],
        requiredLevel: 3,
        category: "Software Development",
        practicalDemoIdea:
          "Apply graphs, caching (LRU), or indexing cleanly inside a real project or benchmarked repo.",
      },
      {
        skill: "API & Database Design",
        aliases: ["SQL", "FastAPI", "Node.js", "TCP/IP & HTTP"],
        requiredLevel: 3,
        category: "Software Development",
        practicalDemoIdea:
          "Design a normalized PostgreSQL schema and REST API with input validation and pagination.",
      },
      {
        skill: "Git & Engineering Workflow",
        aliases: ["Git & GitHub", "Linux / Bash", "Docker"],
        requiredLevel: 3,
        category: "Tools and Technologies",
        practicalDemoIdea:
          "Maintain a public repository with clean commits, README, and automated test CI.",
      },
    ],
    optionalCompetencies: ["Docker", "Redis Caching", "System Design Basics"],
    requiredTools: ["Git & GitHub", "VS Code", "PostgreSQL / SQLite", "Postman", "Testing Frameworks"],
    educationalExpectations:
      "B.Tech / B.E. / B.Sc / MCA in Computer Science, IT, or equivalent engineering discipline with coding portfolio.",
    entryLevelExpectations:
      "Solid problem-solving skills, clean code structure, and 2+ deployed or well-tested software repositories.",
    relevantPracticalProjects: [
      "Task scheduling & notification API with PostgreSQL, auth, and integration tests",
      "Rate-limited URL/telemetry service benchmarked with automated load tests",
    ],
    referenceFrameworks: ["O*NET", "ESCO", "NCO-2015", "National Career Service", "ISCO-08"],
    taxonomyReferenceNote:
      "Role profile aligned conceptually with Software Developers in O*NET, ESCO, NCO-2015, and ISCO-08.",
  },
  {
    id: "full-stack-developer",
    title: "Full-Stack Developer",
    alternativeTitles: [
      "Full-Stack Web Engineer",
      "Product Engineer",
      "Next.js / TypeScript Developer",
    ],
    track: "software",
    category: "Software & Web",
    description:
      "Builds end-to-end web applications spanning responsive UI components, API routes, authentication, database persistence, and cloud deployment.",
    responsibilities: [
      "Craft accessible, responsive frontend interfaces with React, Next.js, and Tailwind CSS.",
      "Implement server-side API endpoints, authentication flows, and database queries.",
      "Manage state, validation, error boundaries, and performance optimization.",
      "Ship production builds via Vercel, Docker, or cloud platforms with CI checks.",
    ],
    essentialCompetencies: [
      {
        skill: "TypeScript & JavaScript",
        aliases: ["TypeScript", "JavaScript", "HTML & CSS"],
        requiredLevel: 4,
        category: "Programming Languages",
        practicalDemoIdea:
          "Build a strictly typed full-stack application with shared client/server TypeScript interfaces.",
      },
      {
        skill: "React & Next.js",
        aliases: ["React", "Next.js", "Tailwind CSS"],
        requiredLevel: 4,
        category: "Software Development",
        practicalDemoIdea:
          "Ship a responsive multi-page Next.js App Router product with clean UI state and forms.",
      },
      {
        skill: "Backend APIs & SQL Databases",
        aliases: ["Node.js", "SQL", "FastAPI", "Vercel & Supabase", "TCP/IP & HTTP"],
        requiredLevel: 3,
        category: "Software Development",
        practicalDemoIdea:
          "Implement authenticated CRUD endpoints backed by PostgreSQL/Supabase with validation.",
      },
      {
        skill: "Git & Deployment",
        aliases: ["Git & GitHub", "CI/CD Pipelines", "Docker"],
        requiredLevel: 3,
        category: "Tools and Technologies",
        practicalDemoIdea:
          "Deploy a live production app with environment variable hygiene and passing lint/build checks.",
      },
    ],
    optionalCompetencies: ["Playwright / Vitest E2E Testing", "Redis", "OAuth2"],
    requiredTools: ["Next.js", "TypeScript", "Tailwind CSS", "PostgreSQL / Supabase", "Vercel"],
    educationalExpectations:
      "B.Tech / B.E. / BCA / MCA or strong demonstrable web engineering portfolio.",
    entryLevelExpectations:
      "Live deployed full-stack project with clean UI, database schema, and error handling.",
    relevantPracticalProjects: [
      "Collaborative project tracker with Next.js, Postgres/Supabase, and role-based auth",
      "Real-time analytics portal with API caching and responsive charts",
    ],
    referenceFrameworks: ["O*NET", "ESCO", "NCO-2015", "ISCO-08"],
    taxonomyReferenceNote:
      "Role profile aligned conceptually with Web & Full-Stack Software Developers in O*NET, ESCO, and ISCO-08.",
  },
  {
    id: "ai-ml-engineer",
    title: "AI/ML Engineer",
    alternativeTitles: [
      "Machine Learning Engineer",
      "Applied AI Engineer",
      "Generative AI Application Engineer",
    ],
    track: "software",
    category: "AI & Data",
    description:
      "Develops, trains, evaluates, and deploys machine learning models and LLM-powered AI pipelines into reliable software products.",
    responsibilities: [
      "Build reproducible data preprocessing, feature engineering, and model training pipelines.",
      "Train and fine-tune models using PyTorch, Scikit-Learn, or foundation model APIs.",
      "Design rigorous offline evaluation benchmarks (precision/recall, latency, hallucination checks).",
      "Serve models via FastAPI/Docker endpoints with structured outputs and safety guardrails.",
    ],
    essentialCompetencies: [
      {
        skill: "Python & Scientific Stack",
        aliases: ["Python", "Pandas & NumPy"],
        requiredLevel: 4,
        category: "Programming Languages",
        practicalDemoIdea:
          "Write a clean Python training and evaluation pipeline with reproducible random seeds and metrics.",
      },
      {
        skill: "PyTorch / Scikit-Learn",
        aliases: ["PyTorch", "TensorFlow", "Scikit-Learn", "Computer Vision"],
        requiredLevel: 3,
        category: "AI and Machine Learning",
        practicalDemoIdea:
          "Train and compare baseline vs tuned models with cross-validation and confusion-matrix analysis.",
      },
      {
        skill: "LLM Systems & Evaluation",
        aliases: ["LLM & Prompt Engineering"],
        requiredLevel: 3,
        category: "AI and Machine Learning",
        practicalDemoIdea:
          "Build a structured-JSON LLM workflow with schema validation, fallback logic, and test cases.",
      },
      {
        skill: "API Serving & Containers",
        aliases: ["FastAPI", "Docker", "Git & GitHub"],
        requiredLevel: 2,
        category: "Cloud and DevOps",
        practicalDemoIdea:
          "Wrap an inference pipeline in a FastAPI service inside Docker with health/latency checks.",
      },
    ],
    optionalCompetencies: ["Vector Databases (pgvector)", "ONNX / Quantization", "MLflow"],
    requiredTools: ["Python", "PyTorch", "Scikit-Learn", "FastAPI", "Docker", "Jupyter"],
    educationalExpectations:
      "B.Tech / B.E. / M.Tech in CS, AI/DS, ECE, or Mathematics with linear algebra & probability foundations.",
    entryLevelExpectations:
      "End-to-end ML/AI project showing evaluation rigor—not just calling an API without metrics.",
    relevantPracticalProjects: [
      "Document extraction & structured evaluation pipeline with fallback scoring",
      "Edge-optimized defect classification model benchmarked on precision/latency",
    ],
    referenceFrameworks: ["O*NET", "ESCO", "National Career Service"],
    taxonomyReferenceNote:
      "Role profile aligned conceptually with Machine Learning & AI engineering roles in ESCO, O*NET, and NCS.",
  },
  {
    id: "data-scientist",
    title: "Data Scientist",
    alternativeTitles: [
      "Applied Data Scientist",
      "Decision Scientist",
      "Statistical Modeling Analyst",
    ],
    track: "software",
    category: "AI & Data",
    description:
      "Extracts actionable insights from structured and unstructured datasets using statistical modeling, experimentation, and predictive analytics.",
    responsibilities: [
      "Formulate measurable hypotheses, run A/B experiment analyses, and quantify uncertainty.",
      "Clean, join, and transform large datasets using SQL and Python (Pandas/NumPy).",
      "Build interpretable regression, classification, clustering, and forecasting models.",
      "Communicate findings clearly to technical and product stakeholders with visual storytelling.",
    ],
    essentialCompetencies: [
      {
        skill: "Python (Pandas, NumPy, SciPy)",
        aliases: ["Python", "Pandas & NumPy"],
        requiredLevel: 4,
        category: "Programming Languages",
        practicalDemoIdea:
          "Perform end-to-end EDA, missing-data imputation, and feature importance analysis in Python.",
      },
      {
        skill: "SQL & Data Modeling",
        aliases: ["SQL"],
        requiredLevel: 4,
        category: "Programming Languages",
        practicalDemoIdea:
          "Write analytical SQL queries using window functions, CTEs, and cohort aggregations.",
      },
      {
        skill: "Statistical ML Modeling",
        aliases: ["Scikit-Learn", "PyTorch", "TensorFlow"],
        requiredLevel: 3,
        category: "AI and Machine Learning",
        practicalDemoIdea:
          "Build a churn or demand prediction model with proper train/validation/test split and calibration.",
      },
      {
        skill: "Data Storytelling & Communication",
        aliases: ["Technical Communication"],
        requiredLevel: 3,
        category: "Soft Skills",
        practicalDemoIdea:
          "Publish a concise decision memo translating model lift into business/product trade-offs.",
      },
    ],
    optionalCompetencies: ["Causal Inference", "Spark", "Bayesian Statistics"],
    requiredTools: ["Python", "SQL", "Pandas", "Scikit-Learn", "Jupyter", "Matplotlib / Plotly"],
    educationalExpectations:
      "B.Tech / B.Sc / M.Sc in Data Science, Statistics, CS, Mathematics, or Engineering.",
    entryLevelExpectations:
      "Strong statistical reasoning, fluent SQL, and reproducible modeling notebooks with clear validation.",
    relevantPracticalProjects: [
      "Customer retention forecasting model with feature ablation & calibration plots",
      "A/B test statistical power calculator and conversion analysis notebook",
    ],
    referenceFrameworks: ["O*NET", "ESCO", "NCO-2015", "ISCO-08"],
    taxonomyReferenceNote:
      "Role profile aligned conceptually with Data Scientists in O*NET, ESCO, and ISCO-08.",
  },
  {
    id: "data-analyst",
    title: "Data Analyst",
    alternativeTitles: [
      "Business Intelligence Analyst",
      "Product Analyst",
      "Operations Data Analyst",
    ],
    track: "software",
    category: "AI & Data",
    description:
      "Transforms raw operational and product data into accurate KPIs, self-service dashboards, and clear analytical recommendations.",
    responsibilities: [
      "Write complex SQL queries to extract, clean, and reconcile multi-table datasets.",
      "Design interactive dashboards and executive KPI reports tracking funnels and cohorts.",
      "Audit data quality anomalies and partner with engineering on event instrumentation.",
      "Summarize trends, root causes, and actionable recommendations for stakeholders.",
    ],
    essentialCompetencies: [
      {
        skill: "SQL Querying & Joins",
        aliases: ["SQL"],
        requiredLevel: 4,
        category: "Programming Languages",
        practicalDemoIdea:
          "Build a multi-table SQL analytics report using CTEs, window functions, and cohort retention.",
      },
      {
        skill: "Python / Spreadsheet Analysis",
        aliases: ["Python", "Pandas & NumPy"],
        requiredLevel: 3,
        category: "Programming Languages",
        practicalDemoIdea:
          "Automate weekly CSV/database cleaning and outlier detection using Python Pandas.",
      },
      {
        skill: "Visualization & Communication",
        aliases: ["Technical Communication", "Problem Solving"],
        requiredLevel: 3,
        category: "Soft Skills",
        practicalDemoIdea:
          "Create an interactive KPI dashboard with clear metric definitions and executive summary.",
      },
      {
        skill: "Git / Analytical Documentation",
        aliases: ["Git & GitHub"],
        requiredLevel: 2,
        category: "Tools and Technologies",
        practicalDemoIdea:
          "Version-control SQL transformations and document metric formulas in a clean repo.",
      },
    ],
    optionalCompetencies: ["Tableau / Power BI", "dbt", "Google Analytics / Telemetry"],
    requiredTools: ["SQL (PostgreSQL / BigQuery)", "Python / Pandas", "Excel / Sheets", "BI Tools"],
    educationalExpectations:
      "Bachelor's degree in CS, Data Science, Engineering, Statistics, Economics, or Mathematics.",
    entryLevelExpectations:
      "High SQL accuracy, attention to data edge cases, and clear visual communication.",
    relevantPracticalProjects: [
      "E-commerce funnel & cohort retention SQL + dashboard case study",
      "Public transit or energy telemetry dataset cleanup & anomaly report",
    ],
    referenceFrameworks: ["O*NET", "ESCO", "NCO-2015", "National Career Service"],
    taxonomyReferenceNote:
      "Role profile aligned conceptually with Data & Operations Research Analysts in O*NET, ESCO, and NCS.",
  },
  {
    id: "cloud-engineer",
    title: "Cloud Engineer",
    alternativeTitles: [
      "Cloud Infrastructure Engineer",
      "Associate Cloud Architect",
      "Platform Engineer",
    ],
    track: "software",
    category: "Cloud & DevOps",
    description:
      "Designs, provisions, and secures scalable cloud compute, networking, storage, and managed database architectures.",
    responsibilities: [
      "Provision cloud resources (VPCs, IAM roles, serverless functions, containers, databases).",
      "Codify infrastructure using Infrastructure-as-Code (Terraform / CloudFormation).",
      "Implement least-privilege IAM, secret management, and cost-monitoring alerts.",
      "Configure observability dashboards, log aggregation, and automated backups.",
    ],
    essentialCompetencies: [
      {
        skill: "Cloud Platforms (AWS / GCP)",
        aliases: ["AWS", "Google Cloud (GCP)", "Vercel & Supabase"],
        requiredLevel: 3,
        category: "Cloud and DevOps",
        practicalDemoIdea:
          "Deploy a multi-tier web service with managed Postgres, object storage, and least-privilege IAM.",
      },
      {
        skill: "Docker & Containerization",
        aliases: ["Docker", "Kubernetes"],
        requiredLevel: 3,
        category: "Cloud and DevOps",
        practicalDemoIdea:
          "Containerize a backend + worker stack with multi-stage Dockerfile and health checks.",
      },
      {
        skill: "Linux & Networking Fundamentals",
        aliases: ["Linux / Bash", "TCP/IP & HTTP"],
        requiredLevel: 3,
        category: "Tools and Technologies",
        practicalDemoIdea:
          "Configure reverse proxy routing, TLS, firewall rules, and diagnose DNS/port issues in Linux.",
      },
      {
        skill: "Python / Scripting & Git",
        aliases: ["Python", "Git & GitHub", "CI/CD Pipelines"],
        requiredLevel: 3,
        category: "Programming Languages",
        practicalDemoIdea:
          "Write a Python or Bash script automating cloud backup checks and environment validation.",
      },
    ],
    optionalCompetencies: ["Terraform", "Kubernetes", "Serverless Architectures"],
    requiredTools: ["AWS / GCP CLI", "Docker", "Terraform", "Linux", "GitHub Actions"],
    educationalExpectations:
      "B.Tech / B.E. in CS, IT, ECE, or related field with networking and OS fundamentals.",
    entryLevelExpectations:
      "Hands-on deployment experience, understanding of VPC/DNS/HTTPS, and strong Linux comfort.",
    relevantPracticalProjects: [
      "Terraform-provisioned API + PostgreSQL stack with automated health alerts",
      "Containerized microservice deployment with zero-downtime rolling updates",
    ],
    referenceFrameworks: ["O*NET", "ESCO", "National Career Service"],
    taxonomyReferenceNote:
      "Role profile aligned conceptually with Computer Network & Cloud Systems Engineers in O*NET, ESCO, and NCS.",
  },
  {
    id: "cybersecurity-analyst",
    title: "Cybersecurity Analyst",
    alternativeTitles: [
      "Application Security Analyst",
      "SOC Analyst",
      "Security Engineering Intern",
    ],
    track: "software",
    category: "Cybersecurity",
    description:
      "Protects applications, networks, and cloud infrastructure by identifying vulnerabilities, hardening configurations, and investigating security events.",
    responsibilities: [
      "Conduct threat modeling and OWASP Top 10 security reviews across web APIs and auth flows.",
      "Analyze network traffic, firewall logs, and endpoint alerts to triage anomalies.",
      "Verify encryption in transit/at rest, secret hygiene, and access-control enforcement.",
      "Document reproducible vulnerability findings and clear remediation steps.",
    ],
    essentialCompetencies: [
      {
        skill: "Networking & Linux Security",
        aliases: ["Linux / Bash", "TCP/IP & HTTP"],
        requiredLevel: 4,
        category: "Tools and Technologies",
        practicalDemoIdea:
          "Capture and inspect HTTP/TLS/DNS anomalies in Wireshark/tcpdump and harden SSH/firewall rules.",
      },
      {
        skill: "Python / Security Scripting",
        aliases: ["Python"],
        requiredLevel: 3,
        category: "Programming Languages",
        practicalDemoIdea:
          "Write a Python log parser or dependency/header security auditor with clean JSON reporting.",
      },
      {
        skill: "Web & API Security (OWASP)",
        aliases: ["Node.js", "TypeScript", "FastAPI", "SQL"],
        requiredLevel: 3,
        category: "Software Development",
        practicalDemoIdea:
          "Audit and patch SQL injection, XSS, and broken access control in a sample web app.",
      },
      {
        skill: "Cloud IAM & Hardening",
        aliases: ["AWS", "Docker", "Git & GitHub"],
        requiredLevel: 2,
        category: "Cloud and DevOps",
        practicalDemoIdea:
          "Scan Docker images for CVEs and enforce non-root container execution.",
      },
    ],
    optionalCompetencies: ["Cryptography", "SIEM / Splunk", "Burp Suite"],
    requiredTools: ["Wireshark", "Linux", "Python", "OWASP ZAP", "Git"],
    educationalExpectations:
      "B.Tech / B.E. in CS, Cybersecurity, IT, or ECE with networking and OS fundamentals.",
    entryLevelExpectations:
      "Clear understanding of TCP/IP, HTTP, authentication pitfalls, and defensive remediation.",
    relevantPracticalProjects: [
      "Automated API security header & secret-leakage scanner in Python",
      "Home-lab packet capture analysis & Linux firewall hardening report",
    ],
    referenceFrameworks: ["O*NET", "ESCO", "NCO-2015", "ISCO-08"],
    taxonomyReferenceNote:
      "Role profile aligned conceptually with Information Security Analysts in O*NET, ESCO, NCO-2015, and ISCO-08.",
  },
  {
    id: "devops-engineer",
    title: "DevOps Engineer",
    alternativeTitles: [
      "Site Reliability Engineer (SRE)",
      "Build & Release Engineer",
      "CI/CD Platform Engineer",
    ],
    track: "software",
    category: "Cloud & DevOps",
    description:
      "Automates software build, test, containerization, deployment, and production observability so engineering teams ship reliably and fast.",
    responsibilities: [
      "Build CI/CD pipelines running linting, automated tests, security scans, and deployments.",
      "Containerize services with Docker and orchestrate workloads on Kubernetes or managed platforms.",
      "Instrument metrics, structured logs, alerts, and incident runbooks.",
      "Eliminate manual operational toil via scripting and Infrastructure-as-Code.",
    ],
    essentialCompetencies: [
      {
        skill: "Docker & Kubernetes",
        aliases: ["Docker", "Kubernetes"],
        requiredLevel: 4,
        category: "Cloud and DevOps",
        practicalDemoIdea:
          "Containerize a multi-service app with Docker Compose / Kubernetes manifests and readiness probes.",
      },
      {
        skill: "CI/CD Pipelines",
        aliases: ["CI/CD Pipelines", "Git & GitHub"],
        requiredLevel: 4,
        category: "Cloud and DevOps",
        practicalDemoIdea:
          "Author a GitHub Actions workflow running build, test, container build, and staging deploy.",
      },
      {
        skill: "Linux & Shell Scripting",
        aliases: ["Linux / Bash", "Python"],
        requiredLevel: 3,
        category: "Tools and Technologies",
        practicalDemoIdea:
          "Write resilient Bash/Python deployment and log-rotation automation scripts.",
      },
      {
        skill: "Cloud Infrastructure",
        aliases: ["AWS", "Google Cloud (GCP)", "Vercel & Supabase", "TCP/IP & HTTP"],
        requiredLevel: 3,
        category: "Cloud and DevOps",
        practicalDemoIdea:
          "Configure cloud reverse proxy, health checks, and environment secret injection.",
      },
    ],
    optionalCompetencies: ["Terraform", "Prometheus & Grafana", "Nginx"],
    requiredTools: ["Docker", "GitHub Actions", "Kubernetes", "Linux / Bash", "Terraform"],
    educationalExpectations:
      "B.Tech / B.E. in CS, IT, or Engineering with strong Linux and software lifecycle experience.",
    entryLevelExpectations:
      "Demonstrated CI/CD pipeline, containerization project, and ability to debug build/runtime failures.",
    relevantPracticalProjects: [
      "End-to-end GitHub Actions CI/CD + Docker + Nginx deployment pipeline",
      "Containerized web app monitored with Prometheus/Grafana alerts",
    ],
    referenceFrameworks: ["O*NET", "ESCO", "National Career Service"],
    taxonomyReferenceNote:
      "Role profile aligned conceptually with DevOps & Systems Reliability roles in O*NET, ESCO, and NCS.",
  },
];

export const HARDWARE_CAREER_COUNT = OCCUPATIONAL_PROFILES.filter(
  (c) => c.track === "hardware"
).length;

export const SOFTWARE_CAREER_COUNT = OCCUPATIONAL_PROFILES.filter(
  (c) => c.track === "software"
).length;

export function getOccupationalProfileById(
  id: string
): OccupationalProfile | undefined {
  return OCCUPATIONAL_PROFILES.find((profile) => profile.id === id);
}

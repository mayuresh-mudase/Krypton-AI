import type { CareerDomain } from "@/types";

export const HARDWARE_DOMAINS: CareerDomain[] = [
  {
    id: "embedded-systems",
    name: "Embedded Systems",
    track: "hardware",
    description:
      "Firmware development, microcontroller programming, RTOS scheduling, and hardware-software bring-up.",
    sampleRoles: [
      "Embedded Firmware Intern",
      "Junior Embedded Software Engineer",
      "MCU Systems Engineer",
    ],
    coreTools: ["C / C++", "ARM Cortex-M", "FreeRTOS", "SPI / I2C / UART"],
    demandLabel: "High Demand",
    baseMatchScore: 84,
  },
  {
    id: "vlsi-semiconductor",
    name: "VLSI and Semiconductor",
    track: "hardware",
    description:
      "Digital RTL design, hardware verification, timing analysis, and ASIC/FPGA synthesis workflows.",
    sampleRoles: [
      "RTL Design Intern",
      "Design Verification Intern",
      "FPGA Engineering Trainee",
    ],
    coreTools: ["Verilog", "SystemVerilog", "Static Timing", "FPGA Toolchains"],
    demandLabel: "High Demand",
    baseMatchScore: 68,
  },
  {
    id: "electronics-engineering",
    name: "Electronics Engineering",
    track: "hardware",
    description:
      "Analog and digital circuit design, power regulation, signal conditioning, and lab instrumentation.",
    sampleRoles: [
      "Hardware Design Intern",
      "Analog Electronics Intern",
      "Power Systems Trainee",
    ],
    coreTools: ["LTspice", "Oscilloscope", "Op-Amp Design", "Power Electronics"],
    demandLabel: "Core Industry",
    baseMatchScore: 76,
  },
  {
    id: "pcb-design",
    name: "PCB Design",
    track: "hardware",
    description:
      "Schematic capture, multi-layer board layout, impedance control, and DFM/DFA manufacturing prep.",
    sampleRoles: [
      "PCB Layout Intern",
      "ECAD Engineer",
      "Hardware Prototyping Intern",
    ],
    coreTools: ["KiCad", "Altium Designer", "Signal Integrity", "Gerber / BOM"],
    demandLabel: "Core Industry",
    baseMatchScore: 73,
  },
  {
    id: "iot-communication-systems",
    name: "IoT and Communication Systems",
    track: "hardware",
    description:
      "Connected sensor nodes, low-power wireless protocols, edge telemetry, and MQTT/BLE gateways.",
    sampleRoles: [
      "IoT Systems Intern",
      "Wireless Firmware Intern",
      "Edge Connectivity Engineer",
    ],
    coreTools: ["ESP32", "BLE / LoRa", "MQTT", "RF Basics"],
    demandLabel: "Growing",
    baseMatchScore: 81,
  },
  {
    id: "hardware-testing-validation",
    name: "Hardware Testing and Validation",
    track: "hardware",
    description:
      "Automated bench testing, silicon/board bring-up, fault isolation, and reliability compliance.",
    sampleRoles: [
      "Hardware Validation Intern",
      "Board Bring-Up Engineer",
      "Test Automation Intern",
    ],
    coreTools: ["Python PyVISA", "Logic Analyzer", "JTAG / SWD", "HIL Testing"],
    demandLabel: "Core Industry",
    baseMatchScore: 71,
  },
];

export const SOFTWARE_DOMAINS: CareerDomain[] = [
  {
    id: "software-development",
    name: "Software Development",
    track: "software",
    description:
      "Object-oriented engineering, data structures, algorithms, clean APIs, and production testing.",
    sampleRoles: [
      "Software Engineering Intern",
      "Backend Developer Intern",
      "Associate Systems Developer",
    ],
    coreTools: ["TypeScript", "Python", "Git", "Data Structures & Algorithms"],
    demandLabel: "High Demand",
    baseMatchScore: 82,
  },
  {
    id: "ai-machine-learning",
    name: "AI and Machine Learning",
    track: "software",
    description:
      "Applied machine learning pipelines, model evaluation, LLM integration, and edge inference.",
    sampleRoles: [
      "ML Engineering Intern",
      "Applied AI Intern",
      "Data & AI Research Intern",
    ],
    coreTools: ["Python", "PyTorch", "Scikit-Learn", "Prompt & Eval Systems"],
    demandLabel: "High Demand",
    baseMatchScore: 74,
  },
  {
    id: "data-science",
    name: "Data Science",
    track: "software",
    description:
      "Exploratory data analysis, statistical modeling, SQL pipelines, and decision dashboards.",
    sampleRoles: [
      "Data Science Intern",
      "Product Analytics Intern",
      "Quantitative Analyst Intern",
    ],
    coreTools: ["Python", "SQL", "Pandas", "Statistical Modeling"],
    demandLabel: "Growing",
    baseMatchScore: 70,
  },
  {
    id: "cloud-computing",
    name: "Cloud Computing",
    track: "software",
    description:
      "Distributed cloud architectures, serverless compute, managed databases, and IAM security.",
    sampleRoles: [
      "Cloud Engineering Intern",
      "Solutions Architect Intern",
      "Platform Infrastructure Intern",
    ],
    coreTools: ["AWS / GCP", "Docker", "Serverless", "Networking & IAM"],
    demandLabel: "High Demand",
    baseMatchScore: 69,
  },
  {
    id: "cybersecurity",
    name: "Cybersecurity",
    track: "software",
    description:
      "Application security, threat modeling, network hardening, and vulnerability assessment.",
    sampleRoles: [
      "Security Engineering Intern",
      "AppSec Analyst Intern",
      "SOC Analyst Trainee",
    ],
    coreTools: ["Linux", "OWASP Top 10", "Wireshark", "Cryptography Basics"],
    demandLabel: "Growing",
    baseMatchScore: 64,
  },
  {
    id: "devops-fullstack",
    name: "DevOps and Full-Stack Development",
    track: "software",
    description:
      "End-to-end web applications, CI/CD automation, containerization, and observability.",
    sampleRoles: [
      "Full-Stack Engineering Intern",
      "DevOps Intern",
      "Site Reliability Intern",
    ],
    coreTools: ["Next.js", "PostgreSQL", "Docker", "GitHub Actions"],
    demandLabel: "High Demand",
    baseMatchScore: 79,
  },
];

export const ALL_CAREER_DOMAINS: CareerDomain[] = [
  ...HARDWARE_DOMAINS,
  ...SOFTWARE_DOMAINS,
];

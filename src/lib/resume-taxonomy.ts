import type {
  AnalyzedSkill,
  ProficiencyLevel,
  ResumeSkillCategory,
  SkillCategory,
} from "@/types";

export interface TaxonomyEntry {
  canonical: string;
  category: ResumeSkillCategory;
  track: SkillCategory;
  aliases: string[];
}

export const SKILL_TAXONOMY: TaxonomyEntry[] = [
  // Programming Languages
  { canonical: "C", category: "Programming Languages", track: "hardware", aliases: ["c programming", "ansi c", "embedded c", "c/c++"] },
  { canonical: "C++", category: "Programming Languages", track: "hardware", aliases: ["cpp", "c/c++", "embedded c++", "modern c++"] },
  { canonical: "Python", category: "Programming Languages", track: "software", aliases: ["python3", "py"] },
  { canonical: "TypeScript", category: "Programming Languages", track: "software", aliases: ["ts"] },
  { canonical: "JavaScript", category: "Programming Languages", track: "software", aliases: ["js", "es6"] },
  { canonical: "Java", category: "Programming Languages", track: "software", aliases: ["core java"] },
  { canonical: "Rust", category: "Programming Languages", track: "software", aliases: ["rust-lang"] },
  { canonical: "Go", category: "Programming Languages", track: "software", aliases: ["golang"] },
  { canonical: "SQL", category: "Programming Languages", track: "software", aliases: ["postgresql", "mysql", "sqlite", "tsql"] },
  { canonical: "MATLAB", category: "Programming Languages", track: "hardware", aliases: ["simulink"] },

  // Embedded Systems
  { canonical: "FreeRTOS", category: "Embedded Systems", track: "hardware", aliases: ["rtos", "zephyr", "zephyr rtos"] },
  { canonical: "STM32", category: "Embedded Systems", track: "hardware", aliases: ["stm32f4", "stm32cubeide", "arm cortex-m", "cortex-m"] },
  { canonical: "ESP32", category: "Embedded Systems", track: "hardware", aliases: ["esp8266", "esp-idf"] },
  { canonical: "Arduino", category: "Embedded Systems", track: "hardware", aliases: ["avr", "atmega"] },
  { canonical: "Embedded Linux", category: "Embedded Systems", track: "hardware", aliases: ["yocto", "buildroot", "device drivers", "kernel modules"] },
  { canonical: "Raspberry Pi", category: "Embedded Systems", track: "hardware", aliases: ["rpi"] },
  { canonical: "Firmware Development", category: "Embedded Systems", track: "hardware", aliases: ["bare-metal", "bare metal", "firmware", "interrupts", "dma"] },

  // Electronics and Hardware
  { canonical: "Analog Circuit Design", category: "Electronics and Hardware", track: "hardware", aliases: ["analog circuits", "op-amp", "op amp", "signal conditioning"] },
  { canonical: "Digital Electronics", category: "Electronics and Hardware", track: "hardware", aliases: ["digital logic", "combinational", "sequential logic"] },
  { canonical: "Power Electronics", category: "Electronics and Hardware", track: "hardware", aliases: ["buck converter", "boost converter", "mosfet", "pmic", "power management"] },
  { canonical: "LTspice", category: "Electronics and Hardware", track: "hardware", aliases: ["pspice", "ngspice", "spice simulation"] },
  { canonical: "Lab Instrumentation", category: "Electronics and Hardware", track: "hardware", aliases: ["oscilloscope", "logic analyzer", "multimeter", "spectrum analyzer", "jtag", "swd"] },

  // VLSI and Semiconductor
  { canonical: "Verilog", category: "VLSI and Semiconductor", track: "hardware", aliases: ["verilog hdl"] },
  { canonical: "SystemVerilog", category: "VLSI and Semiconductor", track: "hardware", aliases: ["uvm", "sva"] },
  { canonical: "VHDL", category: "VLSI and Semiconductor", track: "hardware", aliases: [] },
  { canonical: "FPGA Design", category: "VLSI and Semiconductor", track: "hardware", aliases: ["fpga", "vivado", "quartus", "xilinx"] },
  { canonical: "ASIC & RTL Design", category: "VLSI and Semiconductor", track: "hardware", aliases: ["rtl", "rtl design", "static timing analysis", "sta", "cadence", "synopsys", "cmos"] },

  // PCB Design
  { canonical: "KiCad", category: "PCB Design", track: "hardware", aliases: [] },
  { canonical: "Altium Designer", category: "PCB Design", track: "hardware", aliases: ["altium"] },
  { canonical: "OrCAD / Allegro", category: "PCB Design", track: "hardware", aliases: ["orcad", "allegro", "eagle"] },
  { canonical: "PCB Layout & DFM", category: "PCB Design", track: "hardware", aliases: ["pcb", "pcb design", "schematic capture", "multi-layer pcb", "gerber", "impedance control", "signal integrity"] },

  // Communication Protocols
  { canonical: "SPI", category: "Communication Protocols", track: "hardware", aliases: [] },
  { canonical: "I2C", category: "Communication Protocols", track: "hardware", aliases: ["i²c"] },
  { canonical: "UART", category: "Communication Protocols", track: "hardware", aliases: ["rs-232", "rs232", "rs-485", "rs485"] },
  { canonical: "CAN Bus", category: "Communication Protocols", track: "hardware", aliases: ["can", "can-fd"] },
  { canonical: "BLE / Bluetooth", category: "Communication Protocols", track: "hardware", aliases: ["ble", "bluetooth low energy"] },
  { canonical: "MQTT", category: "Communication Protocols", track: "hardware", aliases: ["coap", "lorawan", "lora", "zigbee"] },
  { canonical: "TCP/IP & HTTP", category: "Communication Protocols", track: "software", aliases: ["tcp/ip", "websockets", "grpc", "rest api", "restful"] },

  // Software Development
  { canonical: "React", category: "Software Development", track: "software", aliases: ["reactjs", "react.js"] },
  { canonical: "Next.js", category: "Software Development", track: "software", aliases: ["nextjs"] },
  { canonical: "Node.js", category: "Software Development", track: "software", aliases: ["nodejs", "express", "express.js"] },
  { canonical: "FastAPI", category: "Software Development", track: "software", aliases: ["django", "flask"] },
  { canonical: "Tailwind CSS", category: "Software Development", track: "software", aliases: ["tailwindcss"] },
  { canonical: "Data Structures & Algorithms", category: "Software Development", track: "software", aliases: ["dsa", "algorithms", "data structures", "oop"] },
  { canonical: "HTML & CSS", category: "Software Development", track: "software", aliases: ["html5", "css3"] },

  // AI and Machine Learning
  { canonical: "PyTorch", category: "AI and Machine Learning", track: "software", aliases: [] },
  { canonical: "TensorFlow", category: "AI and Machine Learning", track: "software", aliases: ["keras"] },
  { canonical: "Scikit-Learn", category: "AI and Machine Learning", track: "software", aliases: ["scikit learn", "sklearn"] },
  { canonical: "Pandas & NumPy", category: "AI and Machine Learning", track: "software", aliases: ["pandas", "numpy"] },
  { canonical: "LLM & Prompt Engineering", category: "AI and Machine Learning", track: "software", aliases: ["gemini", "openai", "langchain", "rag", "llm"] },
  { canonical: "Computer Vision", category: "AI and Machine Learning", track: "software", aliases: ["opencv", "yolo"] },

  // Cloud and DevOps
  { canonical: "Docker", category: "Cloud and DevOps", track: "software", aliases: ["containers", "docker compose"] },
  { canonical: "Kubernetes", category: "Cloud and DevOps", track: "software", aliases: ["k8s"] },
  { canonical: "AWS", category: "Cloud and DevOps", track: "software", aliases: ["amazon web services", "ec2", "s3", "lambda"] },
  { canonical: "Google Cloud (GCP)", category: "Cloud and DevOps", track: "software", aliases: ["gcp", "google cloud"] },
  { canonical: "CI/CD Pipelines", category: "Cloud and DevOps", track: "software", aliases: ["ci/cd", "github actions", "jenkins"] },
  { canonical: "Vercel & Supabase", category: "Cloud and DevOps", track: "software", aliases: ["vercel", "supabase", "firebase"] },

  // Tools and Technologies
  { canonical: "Git & GitHub", category: "Tools and Technologies", track: "core", aliases: ["git", "github", "gitlab"] },
  { canonical: "Linux / Bash", category: "Tools and Technologies", track: "core", aliases: ["linux", "ubuntu", "bash", "shell scripting"] },
  { canonical: "VS Code", category: "Tools and Technologies", track: "core", aliases: ["visual studio code"] },
  { canonical: "Postman", category: "Tools and Technologies", track: "core", aliases: ["swagger", "openapi"] },
  { canonical: "Jira / Agile", category: "Tools and Technologies", track: "core", aliases: ["jira", "scrum", "agile"] },

  // Soft Skills
  { canonical: "Technical Communication", category: "Soft Skills", track: "core", aliases: ["communication", "documentation", "technical writing", "presentation"] },
  { canonical: "Team Collaboration", category: "Soft Skills", track: "core", aliases: ["teamwork", "collaboration", "cross-functional"] },
  { canonical: "Leadership & Mentoring", category: "Soft Skills", track: "core", aliases: ["leadership", "mentoring", "team lead", "led a team"] },
  { canonical: "Problem Solving", category: "Soft Skills", track: "core", aliases: ["problem-solving", "debugging", "analytical thinking", "troubleshooting"] },
];

export const CORE_RESUME_SKILL_CATEGORIES: ResumeSkillCategory[] = [
  "Programming Languages",
  "Embedded Systems",
  "Electronics and Hardware",
  "VLSI and Semiconductor",
  "PCB Design",
  "Communication Protocols",
  "Software Development",
  "AI and Machine Learning",
  "Cloud and DevOps",
  "Tools and Technologies",
  "Soft Skills",
];

export function mapResumeCategoryToTrack(
  category: ResumeSkillCategory
): SkillCategory {
  const lower = category.toLowerCase();
  if (
    lower.includes("embedded") ||
    lower.includes("electronics") ||
    lower.includes("hardware") ||
    lower.includes("vlsi") ||
    lower.includes("semiconductor") ||
    lower.includes("pcb") ||
    lower.includes("protocol")
  ) {
    return "hardware";
  }
  if (
    lower.includes("software") ||
    lower.includes("ai") ||
    lower.includes("machine learning") ||
    lower.includes("cloud") ||
    lower.includes("devops") ||
    lower.includes("data") ||
    lower.includes("web") ||
    lower.includes("security")
  ) {
    return "software";
  }
  return "core";
}

/**
 * Calibrates proficiency strictly against demonstrated evidence.
 * Self-reported skills without project/experience proof cannot exceed Level 2 (Basic Understanding).
 */
export function calibrateSkillProficiency(
  skill: Pick<AnalyzedSkill, "evidenceType" | "proficiencyLevel" | "evidence">
): ProficiencyLevel {
  const hasRealEvidence =
    skill.evidenceType === "demonstrated" &&
    Boolean(skill.evidence) &&
    !skill.evidence.toLowerCase().includes("listed only") &&
    !skill.evidence.toLowerCase().includes("no supporting");

  if (!hasRealEvidence) {
    return skill.proficiencyLevel === 1 ? 1 : 2;
  }

  return Math.min(4, Math.max(2, skill.proficiencyLevel)) as ProficiencyLevel;
}

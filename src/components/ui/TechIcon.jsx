import {
  SiReact,
  SiNextdotjs,
  SiTypescript,
  SiJavascript,
  SiPython,
  SiC,
  SiHtml5,
  SiNodedotjs,
  SiExpress,
  SiMongodb,
  SiPostgresql,
  SiSupabase,
  SiMysql,
  SiRedis,
  SiDocker,
  SiTraefikproxy,
  SiVercel,
  SiFirebase,
  SiRender,
  SiStripe,
  SiTailwindcss,
  SiOpenai,
  SiGooglegemini,
  SiPytorch,
  SiTensorflow,
  SiScikitlearn,
  SiNumpy,
  SiPandas,
  SiThreedotjs,
  SiFramer,
  SiGreensock,
  SiRadixui,
  SiShadcnui,
  SiZod,
  SiVite,
  SiGit,
  SiGithub,
  SiPhp,
  SiOpengl,
  SiReactquery,
  SiMongoose,
  SiJsonwebtokens,
} from 'react-icons/si';
import { FaAws, FaCss3Alt } from 'react-icons/fa';
import {
  ShieldCheck,
  Bot,
  BrainCircuit,
  Cpu,
  Database,
  Globe,
  Layers,
  Workflow,
  Terminal,
  Boxes,
  Lock,
  Sparkles,
  FileSpreadsheet,
  HeartPulse,
  Scale,
  ShoppingCart,
  WifiOff,
  Binary,
  Dna,
  AudioLines,
  Gamepad2,
} from 'lucide-react';

const ICON_RULES = [
  { test: /next\.?js/i, icon: SiNextdotjs, color: '#FFFFFF', lightColor: '#111316', anim: 'pulse' },
  { test: /react\s*query|tanstack/i, icon: SiReactquery, color: '#FF4154', anim: 'spin' },
  { test: /react/i, icon: SiReact, color: '#61DAFB', anim: 'spin' },
  { test: /typescript/i, icon: SiTypescript, color: '#3178C6', anim: 'pop' },
  { test: /javascript/i, icon: SiJavascript, color: '#F7DF1E', lightColor: '#CA8A04', anim: 'pop' },
  { test: /python/i, icon: SiPython, color: '#3776AB', anim: 'float' },
  { test: /^c$/i, icon: SiC, color: '#A8B9CC', lightColor: '#3B5998', anim: 'pop' },
  { test: /html/i, icon: SiHtml5, color: '#E34F26', anim: 'pop' },
  { test: /css/i, icon: FaCss3Alt, color: '#1572B6', anim: 'pop' },
  { test: /tailwind/i, icon: SiTailwindcss, color: '#38BDF8', anim: 'float' },
  { test: /three\.?js|webgl/i, icon: SiThreedotjs, color: '#FFE135', lightColor: '#16191D', anim: 'spin' },
  { test: /framer/i, icon: SiFramer, color: '#00AAFF', anim: 'pop' },
  { test: /gsap/i, icon: SiGreensock, color: '#88CE02', anim: 'pop' },
  { test: /radix/i, icon: SiRadixui, color: '#E5E7EB', lightColor: '#16191D', anim: 'pop' },
  { test: /shadcn/i, icon: SiShadcnui, color: '#E5E7EB', lightColor: '#16191D', anim: 'pop' },
  { test: /node\.?js/i, icon: SiNodedotjs, color: '#5FA04E', anim: 'pulse' },
  { test: /express/i, icon: SiExpress, color: '#E5E7EB', lightColor: '#16191D', anim: 'pop' },
  { test: /mongodb/i, icon: SiMongodb, color: '#47A248', anim: 'float' },
  { test: /mongoose/i, icon: SiMongoose, color: '#CC342D', anim: 'pop' },
  { test: /supabase/i, icon: SiSupabase, color: '#3ECF8E', anim: 'pulse' },
  { test: /postgres/i, icon: SiPostgresql, color: '#4169E1', anim: 'pop' },
  { test: /mysql/i, icon: SiMysql, color: '#4479A1', anim: 'pop' },
  { test: /redis|bullmq/i, icon: SiRedis, color: '#FF4438', anim: 'pulse' },
  { test: /docker/i, icon: SiDocker, color: '#2496ED', anim: 'float' },
  { test: /traefik/i, icon: SiTraefikproxy, color: '#24A1C1', anim: 'spin' },
  { test: /vercel/i, icon: SiVercel, color: '#FFFFFF', lightColor: '#111316', anim: 'pop' },
  { test: /firebase/i, icon: SiFirebase, color: '#FFCA28', lightColor: '#D97706', anim: 'pulse' },
  { test: /render/i, icon: SiRender, color: '#46E3B7', lightColor: '#0D9488', anim: 'pop' },
  { test: /aws/i, icon: FaAws, color: '#FF9900', anim: 'float' },
  { test: /stripe/i, icon: SiStripe, color: '#635BFF', anim: 'pulse' },
  { test: /openai/i, icon: SiOpenai, color: '#10A37F', anim: 'spin' },
  { test: /gemini/i, icon: SiGooglegemini, color: '#8E75B2', anim: 'pulse' },
  { test: /pytorch/i, icon: SiPytorch, color: '#EE4C2C', anim: 'pulse' },
  { test: /tensorflow/i, icon: SiTensorflow, color: '#FF6F00', anim: 'pop' },
  { test: /scikit/i, icon: SiScikitlearn, color: '#F7931E', anim: 'pop' },
  { test: /numpy/i, icon: SiNumpy, color: '#4DABCF', anim: 'pop' },
  { test: /pandas/i, icon: SiPandas, color: '#9B87F5', anim: 'pop' },
  { test: /zod/i, icon: SiZod, color: '#3E67B1', anim: 'pop' },
  { test: /vite/i, icon: SiVite, color: '#646CFF', anim: 'pulse' },
  { test: /github/i, icon: SiGithub, color: '#FFFFFF', lightColor: '#111316', anim: 'pop' },
  { test: /\bgit\b/i, icon: SiGit, color: '#F05032', anim: 'pop' },
  { test: /php/i, icon: SiPhp, color: '#777BB4', anim: 'pop' },
  { test: /opengl/i, icon: SiOpengl, color: '#5586A4', anim: 'spin' },
  { test: /jwt/i, icon: SiJsonwebtokens, color: '#D63AFF', anim: 'spin' },
  // Conceptual & Domain Engineering Icons
  { test: /rbac|rls|bcrypt|helmet|guardrail|security/i, icon: ShieldCheck, color: '#FFE135', lightColor: '#B45309', anim: 'pulse' },
  { test: /react pattern|agent|openrouter|ai-assisted|sdlc/i, icon: Bot, color: '#C4FF3B', lightColor: '#4D8B00', anim: 'float' },
  { test: /omics|tcga|bioinformatics/i, icon: Dna, color: '#38BDF8', anim: 'spin' },
  { test: /vae|unsupervised|t-sne|sentence|statistical/i, icon: BrainCircuit, color: '#A78BFA', anim: 'pulse' },
  { test: /mel|audio|spectrogram/i, icon: AudioLines, color: '#FF7A2F', anim: 'pulse' },
  { test: /3d|terrain|physics|game/i, icon: Gamepad2, color: '#38BDF8', anim: 'float' },
  { test: /sql|3nf|foreign|schema|aggregation|data pipeline/i, icon: Database, color: '#22C55E', anim: 'pop' },
  { test: /i18n|rest|rpc|api/i, icon: Globe, color: '#38BDF8', anim: 'spin' },
  { test: /excel/i, icon: FileSpreadsheet, color: '#22C55E', anim: 'pop' },
  { test: /health|clinical/i, icon: HeartPulse, color: '#EF4444', anim: 'pulse' },
  { test: /legal/i, icon: Scale, color: '#FF7A2F', anim: 'pop' },
  { test: /pos|commerce/i, icon: ShoppingCart, color: '#FFE135', lightColor: '#CA8A04', anim: 'pop' },
  { test: /offline/i, icon: WifiOff, color: '#38BDF8', anim: 'pop' },
  { test: /0% ai/i, icon: Terminal, color: '#C4FF3B', lightColor: '#4D8B00', anim: 'pulse' },
  { test: /algorithm|data structure|oop|system design/i, icon: Binary, color: '#FFE135', lightColor: '#B45309', anim: 'pop' },
  { test: /structured|fallback/i, icon: Workflow, color: '#38BDF8', anim: 'float' },
  { test: /lock|auth/i, icon: Lock, color: '#FF7A2F', anim: 'pop' },
];

export function resolveTechMeta(label = '') {
  for (const rule of ICON_RULES) {
    if (rule.test.test(label)) {
      return rule;
    }
  }
  return { icon: Cpu, color: '#94A3B8', lightColor: '#475569', anim: 'pop' };
}

export function TechIcon({ label, size = 13, active = false }) {
  const meta = resolveTechMeta(label);
  const Icon = meta.icon;

  const animClass =
    meta.anim === 'spin'
      ? active
        ? 'tech-icon-spin-active'
        : 'group-hover/chip:animate-[spin_2.2s_linear_infinite]'
      : meta.anim === 'float'
        ? 'group-hover/chip:-translate-y-0.5'
        : meta.anim === 'pulse'
          ? 'group-hover/chip:scale-125'
          : 'group-hover/chip:scale-115 group-hover/chip:-rotate-6';

  return (
    <span
      className={`tech-icon-glyph inline-flex items-center justify-center shrink-0 transition-transform duration-200 ${animClass}`}
      style={{
        '--icon-dark': meta.color,
        '--icon-light': meta.lightColor || meta.color,
        filter: active ? `drop-shadow(0 0 6px ${meta.color}55)` : undefined,
      }}
      aria-hidden="true"
    >
      <Icon size={size} />
    </span>
  );
}

export { Boxes, Layers, Sparkles };

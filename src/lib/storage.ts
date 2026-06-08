/**
 * Simple in-memory + localStorage storage adapter for MVP.
 *
 * In production, replace with Prisma DB. For now, all data
 * is persisted to localStorage keyed by user email.
 */

export interface UserRecord {
  id: string;
  email: string;
  password: string; // hashed
  name: string;
  credits: number;
  createdAt: string;
}

export interface ProductRecord {
  id: string;
  userId: string;
  name: string;
  imageUrl: string;
  description?: string;
  createdAt: string;
}

export interface DesignRecord {
  id: string;
  userId: string;
  productId: string;
  templateId: string | null;
  size: { width: number; height: number };
  prompt: string;
  style: string;
  status: "PENDING" | "PROCESSING" | "COMPLETED" | "FAILED";
  createdAt: string;
}

export interface GenerationRecord {
  id: string;
  designId: string;
  variantIndex: number;
  imageUrl: string;
  promptUsed: string;
  sizeUsed: { width: number; height: number };
  createdAt: string;
}

export interface TemplateRecord {
  id: string;
  name: string;
  category: string;
  promptTemplate: string;
  style: string;
  isActive: boolean;
}

// ── Helpers ──────────────────────────────────────────────────

function storageKey(userId: string, key: string) {
  return `crossai:${userId}:${key}`;
}

function load<T>(key: string): T[] {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function save<T>(key: string, items: T[]) {
  localStorage.setItem(key, JSON.stringify(items));
}

// ── Template store ───────────────────────────────────────────

// Pre-seeded 28 templates (same as prisma/seed.ts)
const SEED_TEMPLATES: TemplateRecord[] = [
  // 室内
  { id: "t-001", name: "现代客厅", category: "室内", promptTemplate: "A modern living room setting with warm lighting, neutral tones, and comfortable furniture", style: "modern living room", isActive: true },
  { id: "t-002", name: "简约卧室", category: "室内", promptTemplate: "A minimalist bedroom background with soft natural light, clean lines, and neutral colors", style: "minimalist bedroom", isActive: true },
  { id: "t-003", name: "专业工作台", category: "室内", promptTemplate: "A professional desk workspace with organized setup, subtle depth of field, warm desk lighting", style: "professional desk", isActive: true },
  { id: "t-004", name: "办公室环境", category: "室内", promptTemplate: "A modern office environment with glass windows, plants, and professional atmosphere", style: "office setting", isActive: true },
  { id: "t-005", name: "厨房台面", category: "室内", promptTemplate: "A modern kitchen countertop with marble surface, subtle greenery, natural daylight", style: "kitchen counter", isActive: true },
  { id: "t-006", name: "书房场景", category: "室内", promptTemplate: "A cozy study room with bookshelves, warm lighting, and elegant decor", style: "study room", isActive: true },
  { id: "t-007", name: "浴室场景", category: "室内", promptTemplate: "A luxury bathroom setting with marble tiles, soft lighting, and plants", style: "bathroom", isActive: true },
  { id: "t-008", name: "玄关设计", category: "室内", promptTemplate: "A stylish entryway with modern decor, natural lighting, and minimalist design", style: "entryway", isActive: true },
  // 户外
  { id: "t-009", name: "海滩度假", category: "户外", promptTemplate: "A beautiful beach resort background with turquoise water, white sand, and sunny weather", style: "beach resort", isActive: true },
  { id: "t-010", name: "高山风景", category: "户外", promptTemplate: "A majestic mountain landscape with snow-capped peaks, blue sky, and natural lighting", style: "mountain landscape", isActive: true },
  { id: "t-011", name: "森林花园", category: "户外", promptTemplate: "A lush forest garden with green foliage, dappled sunlight, and fresh atmosphere", style: "forest garden", isActive: true },
  { id: "t-012", name: "城市天际线", category: "户外", promptTemplate: "A modern city skyline with skyscrapers, golden hour lighting, and urban atmosphere", style: "city skyline", isActive: true },
  { id: "t-013", name: "屋顶花园", category: "户外", promptTemplate: "A beautiful rooftop garden with city views, string lights, and comfortable seating", style: "rooftop garden", isActive: true },
  { id: "t-014", name: "泳池派对", category: "户外", promptTemplate: "A luxury pool side setting with blue water, lounge chairs, and tropical plants", style: "pool setting", isActive: true },
  { id: "t-015", name: "露天花园", category: "户外", promptTemplate: "A garden terrace with flower beds, stone paths, and natural garden furniture", style: "garden terrace", isActive: true },
  // 场景
  { id: "t-016", name: "极简白背景", category: "场景", promptTemplate: "A clean white studio background with soft gradient, professional product photography", style: "minimal white", isActive: true },
  { id: "t-017", name: "木质纹理", category: "场景", promptTemplate: "A warm wooden surface background with natural grain texture, soft lighting", style: "wooden texture", isActive: true },
  { id: "t-018", name: "大理石质感", category: "场景", promptTemplate: "A luxury marble surface background with subtle veining, professional lighting", style: "marble surface", isActive: true },
  { id: "t-019", name: "抽象渐变", category: "场景", promptTemplate: "An abstract colorful gradient background with smooth transitions and modern design", style: "abstract gradient", isActive: true },
  { id: "t-020", name: "波西米亚风", category: "场景", promptTemplate: "A bohemian style setting with macrame, dried flowers, warm earth tones, and rattan", style: "bohemian", isActive: true },
  { id: "t-021", name: "北欧极简", category: "场景", promptTemplate: "A Scandinavian minimalist interior with light wood, white walls, and plants", style: "nordic minimal", isActive: true },
  // 节庆
  { id: "t-022", name: "圣诞节", category: "节庆", promptTemplate: "A festive Christmas scene with Christmas tree, warm lights, snow, and holiday decorations", style: "christmas", isActive: true },
  { id: "t-023", name: "情人节", category: "节庆", promptTemplate: "A romantic Valentine's Day setting with roses, hearts, warm pink tones, and soft lighting", style: "valentine", isActive: true },
];

// Initialize templates in localStorage if empty
// Only run on client side — SSR doesn't have localStorage
function initTemplates() {
  if (typeof window === "undefined") return;
  const existing = load<TemplateRecord>("templates");
  if (existing.length === 0) {
    save("templates", SEED_TEMPLATES);
  }
}
if (typeof window !== "undefined") initTemplates();

// ── User store ───────────────────────────────────────────────

export const userStore = {
  findByEmail(email: string): UserRecord | undefined {
    const users = load<UserRecord>("users");
    return users.find((u) => u.email === email);
  },
  create(data: Omit<UserRecord, "id" | "createdAt">): UserRecord {
    const users = load<UserRecord>("users");
    const record: UserRecord = {
      ...data,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
    };
    users.push(record);
    save("users", users);
    return record;
  },
};

// ── Product store ────────────────────────────────────────────

export const productStore = {
  findByUser(userId: string): ProductRecord[] {
    return load<ProductRecord>(storageKey(userId, "products"));
  },
  create(userId: string, data: Omit<ProductRecord, "id" | "createdAt" | "userId">): ProductRecord {
    const items = load<ProductRecord>(storageKey(userId, "products"));
    const record: ProductRecord = {
      ...data,
      userId,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
    };
    items.push(record);
    save(storageKey(userId, "products"), items);
    return record;
  },
  delete(userId: string, id: string) {
    const items = load<ProductRecord>(storageKey(userId, "products"));
    save(storageKey(userId, "products"), items.filter((p) => p.id !== id));
  },
};

// ── Design store ─────────────────────────────────────────────

export const designStore = {
  findByUser(userId: string): DesignRecord[] {
    return load<DesignRecord>(storageKey(userId, "designs"));
  },
  findById(id: string): DesignRecord | undefined {
    // Search across all users — in a real app, filter by userId
    for (const key of Object.keys(localStorage)) {
      if (key.startsWith("crossai:") && key.endsWith(":designs")) {
        const items = load<DesignRecord>(key);
        const found = items.find((d) => d.id === id);
        if (found) return found;
      }
    }
    return undefined;
  },
  create(userId: string, data: Omit<DesignRecord, "id" | "createdAt" | "userId">): DesignRecord {
    const items = load<DesignRecord>(storageKey(userId, "designs"));
    const record: DesignRecord = {
      ...data,
      userId,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
    };
    items.push(record);
    save(storageKey(userId, "designs"), items);
    return record;
  },
};

// ── Generation store ─────────────────────────────────────────

export const generationStore = {
  findByDesign(designId: string): GenerationRecord[] {
    for (const key of Object.keys(localStorage)) {
      if (key.startsWith("crossai:") && key.endsWith(":generations")) {
        const items = load<GenerationRecord>(key);
        return items.filter((g) => g.designId === designId);
      }
    }
    return [];
  },
  create(designId: string, data: Omit<GenerationRecord, "id" | "createdAt">): GenerationRecord {
    // Find the user key for this design
    for (const key of Object.keys(localStorage)) {
      if (key.startsWith("crossai:") && key.endsWith(":generations")) {
        const items = load<GenerationRecord>(key);
        const record: GenerationRecord = {
          ...data,
          id: crypto.randomUUID(),
          createdAt: new Date().toISOString(),
        };
        items.push(record);
        save(key, items);
        return record;
      }
    }
    // Fallback: use designId as key
    const items = load<GenerationRecord>(`crossai:${designId}:generations`);
    const record: GenerationRecord = {
      ...data,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
    };
    items.push(record);
    save(`crossai:${designId}:generations`, items);
    return record;
  },
};

// ── Template store ──────────────────────────────────────────

export const templateStore = {
  findAll(): TemplateRecord[] {
    return load<TemplateRecord>("templates");
  },
  findById(id: string): TemplateRecord | undefined {
    return load<TemplateRecord>("templates").find((t) => t.id === id);
  },
};

// ── Credits (per-user) ─────────────────────────────────────

export const creditsStore = {
  get(userId: string): number {
    const users = load<UserRecord>("users");
    const user = users.find((u) => u.id === userId);
    return user?.credits ?? 50;
  },
  deduct(userId: string, amount: number): void {
    const users = load<UserRecord>("users");
    const idx = users.findIndex((u) => u.id === userId);
    if (idx >= 0) {
      users[idx].credits = Math.max(0, users[idx].credits - amount);
      save("users", users);
    }
  },
};

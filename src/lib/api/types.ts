// The contract between this frontend and the backend. See design.md.

export type DeityId = "krishna" | "rama" | "shiva" | "durga" | "lakshmi" | "saraswati" | "ganesha" | "hanuman";

export type Situation =
  | "worry" | "fear" | "grief" | "anger" | "confidence" | "loneliness" | "guilt"
  | "money" | "conflict" | "illness" | "beginning" | "restless" | "gratitude";

export type Category = "gita" | "stotra" | "veda" | "everyday";

export type Shloka = {
  id: string;
  title: string;
  /** One verse quarter per line. */
  devanagari: string;
  transliteration: string;
  meaning: string;
  source: string;
  category: Category;
  /** Empty means the verse belongs to no single deity. */
  deities: DeityId[];
  situations: Situation[];
  audioUrl?: string;
  /** False until a knowledgeable person has checked the text. */
  verified: boolean;
};

export type Song = {
  id: string;
  title: string;
  artist: string;
  deities: DeityId[];
  situations: Situation[];
  media: { kind: "audio" | "youtube" | "link"; url: string };
};

export type Product = {
  id: string;
  name: string;
  description: string;
  imageUrl?: string;
  priceInr?: number;
  action: { kind: "shop" | "whatsapp" | "cart" | "none"; url?: string };
};

export type Message = { role: "user" | "assistant"; text: string };
export type SuggestRequest = { deity: DeityId; messages: Message[] };

export type SuggestResponse =
  | { type: "followup"; question: string }
  | { type: "suggestions"; shlokas: { item: Shloka; why: string }[]; songs: Song[]; products: Product[] }
  | { type: "support"; message: string; helplines: { name: string; phone: string }[]; comfort?: Shloka }
  | { type: "nomatch"; message: string };

export type ShlokaQuery = { q?: string; category?: Category; deity?: DeityId; situation?: Situation };

export type Reminder = { enabled: boolean; time: string; timezone: string };

export type ApiErrorCode = "offline" | "signed_out" | "limit" | "server";
export class ApiError extends Error {
  code: ApiErrorCode;
  constructor(code: ApiErrorCode, message: string) {
    super(message);
    this.code = code;
  }
}

export interface Api {
  suggest(request: SuggestRequest, signal?: AbortSignal): Promise<SuggestResponse>;
  shlokas(query: ShlokaQuery): Promise<Shloka[]>;
  shloka(id: string): Promise<Shloka | null>;
  songs(q?: string): Promise<Song[]>;
  daily(): Promise<Shloka>;
  saveReminder(reminder: Reminder): Promise<void>;
  deleteAccount(): Promise<void>;
}

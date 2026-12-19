// Services offerts par l'hôte quand la page tourne comme Artifact Claude
// (window.claude). Sur GitHub Pages, window.claude n'existe pas.

export interface HostDocumentRef { set(value: unknown): Promise<void>; delete(): Promise<void> }
export interface HostDocumentSnapshot { id?: string; data(): Record<string, any> | undefined }
export interface HostCollectionSnapshot { docs: HostDocumentSnapshot[]; metadata?: { fromCache?: boolean } }
export interface HostDatabase {
  doc(path: string): HostDocumentRef;
  collection(path: string): { get(): Promise<HostCollectionSnapshot> };
}
export interface HostUser { id(): Promise<string | null | undefined> }
/** Garde l'état quand l'hôte recharge la page. */
export interface HostHotReload<T> { snapshot?(take: () => T): void; ready?(restore: (saved: T | undefined) => void): void }

interface ClaudeHost {
  use?(capability: "db"): Promise<HostDatabase | undefined>;
  use?(capability: "user"): Promise<HostUser | undefined>;
  hot?: HostHotReload<any>;
}

export const claudeHost = (): ClaudeHost | undefined => (window as unknown as { claude?: ClaudeHost }).claude;

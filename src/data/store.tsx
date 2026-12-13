import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useRef, useState, type ReactNode } from 'react';
import type { AppData, Book, Page, Profile } from '@/domain/types';
import { newId } from '@/domain/pages';
import { initialData, repository } from './repository';

type Action =
  | { type: 'load'; data: AppData }
  | { type: 'profile'; patch: Partial<Profile> }
  | { type: 'upsertPage'; page: Page }
  | { type: 'deletePage'; id: string }
  | { type: 'upsertBook'; book: Book }
  | { type: 'deleteBook'; id: string }
  | { type: 'removeSamples' };

function reducer(state: AppData, a: Action): AppData {
  switch (a.type) {
    case 'load':
      return a.data;
    case 'profile':
      return { ...state, profile: { ...state.profile, ...a.patch } };
    case 'upsertPage': {
      const page = { ...a.page, updatedAt: new Date().toISOString() };
      const exists = state.pages.some((p) => p.id === page.id);
      return { ...state, pages: exists ? state.pages.map((p) => (p.id === page.id ? page : p)) : [...state.pages, page] };
    }
    case 'deletePage':
      return {
        ...state,
        pages: state.pages.filter((p) => p.id !== a.id),
        books: state.books.map((b) => (b.pageIds.includes(a.id) ? { ...b, pageIds: b.pageIds.filter((x) => x !== a.id) } : b)),
      };
    case 'upsertBook': {
      const book = { ...a.book, updatedAt: new Date().toISOString() };
      const exists = state.books.some((b) => b.id === book.id);
      return { ...state, books: exists ? state.books.map((b) => (b.id === book.id ? book : b)) : [book, ...state.books] };
    }
    case 'deleteBook':
      return { ...state, books: state.books.filter((b) => b.id !== a.id) };
    case 'removeSamples': {
      const keep = state.pages.filter((p) => !p.sample);
      const ids = new Set(keep.map((p) => p.id));
      return {
        ...state,
        pages: keep,
        books: state.books.filter((b) => !b.sample).map((b) => ({ ...b, pageIds: b.pageIds.filter((x) => ids.has(x)) })),
      };
    }
  }
}

type Store = {
  ready: boolean;
  data: AppData;
  /** Örnekler gizliyse onlar hariç. */
  pages: Page[];
  saved: Page[];
  drafts: Page[];
  books: Book[];
  page: (id: string) => Page | undefined;
  book: (id: string) => Book | undefined;
  savePage: (p: Page) => void;
  deletePage: (id: string) => void;
  saveBook: (b: Book) => void;
  deleteBook: (id: string) => void;
  createBook: (init: Partial<Book> & { pageIds: string[] }) => Book;
  addToBook: (bookId: string, pageIds: string[]) => void;
  setProfile: (patch: Partial<Profile>) => void;
  removeSamples: () => void;
  replaceAll: (d: AppData) => void;
  toast: string;
  flash: (msg: string) => void;
};

const Ctx = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [data, dispatch] = useReducer(reducer, undefined, initialData);
  const [ready, setReady] = useState(false);
  const [toast, setToast] = useState('');
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    let alive = true;
    repository.load().then((d) => {
      if (!alive) return;
      dispatch({ type: 'load', data: d });
      setReady(true);
    });
    return () => {
      alive = false;
    };
  }, []);

  // Her değişiklikten kısa süre sonra cihaza yaz.
  useEffect(() => {
    if (!ready) return;
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      repository.save(data).catch(() => setToast('Kaydedilemedi. Tarayıcı depolama alanı dolu olabilir.'));
    }, 300);
  }, [data, ready]);

  const flash = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(''), 2600);
  }, []);

  const store = useMemo<Store>(() => {
    const show = data.profile.showSamples;
    const pages = data.pages.filter((p) => show || !p.sample);
    const books = data.books.filter((b) => show || !b.sample);
    return {
      ready,
      data,
      pages,
      saved: pages.filter((p) => p.status === 'saved'),
      drafts: pages.filter((p) => p.status === 'draft').sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)),
      books: [...books].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)),
      page: (id) => data.pages.find((p) => p.id === id),
      book: (id) => data.books.find((b) => b.id === id),
      savePage: (page) => dispatch({ type: 'upsertPage', page }),
      deletePage: (id) => dispatch({ type: 'deletePage', id }),
      saveBook: (book) => dispatch({ type: 'upsertBook', book }),
      deleteBook: (id) => dispatch({ type: 'deleteBook', id }),
      createBook: (init) => {
        const book: Book = {
          id: newId('b'),
          title: 'Yeni kitap',
          sub: '',
          format: 'a5',
          numbers: true,
          bleed: false,
          cover: { style: 'rakam', color: 'cherry', num: '1', scene: 'kucak' },
          updatedAt: new Date().toISOString(),
          ...init,
        };
        dispatch({ type: 'upsertBook', book });
        return book;
      },
      addToBook: (bookId, ids) => {
        const b = data.books.find((x) => x.id === bookId);
        if (!b) return;
        const next = [...b.pageIds, ...ids.filter((id) => !b.pageIds.includes(id))];
        dispatch({ type: 'upsertBook', book: { ...b, pageIds: next } });
      },
      setProfile: (patch) => dispatch({ type: 'profile', patch }),
      removeSamples: () => dispatch({ type: 'removeSamples' }),
      replaceAll: (d) => dispatch({ type: 'load', data: d }),
      toast,
      flash,
    };
  }, [data, ready, toast, flash]);

  return <Ctx.Provider value={store}>{children}</Ctx.Provider>;
}

export function useStore(): Store {
  const s = useContext(Ctx);
  if (!s) throw new Error('useStore, StoreProvider içinde kullanılmalı');
  return s;
}

/** Ruta pública con el prefijo de publicación (`/landing`). Los `<img>` planos no lo agregan solos. */
export const asset = (path: string) => `${process.env.NEXT_PUBLIC_BASE_PATH ?? ''}${path}`;

// let TypeScript accept the non-code files that webpack handles (same as chaise's src/custom.d.ts)
declare module '*.gif';
declare module '*.jpg';
declare module '*.jpeg';
declare module '*.png';
declare module '*.svg';
declare module '*.scss' {
  const content: { [className: string]: string };
  export default content;
}
declare module '*.css';
